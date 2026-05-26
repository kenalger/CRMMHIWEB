import { useEffect, useState, useCallback } from 'react'
import { format } from 'date-fns'
import {
  Phone,
  MessageSquare,
  Calendar,
  Plus,
  MapPin,
  Loader2,
  HelpCircle,
  ListChecks,
  Lock,
  Image as ImageIcon,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { LocationHelpModal } from '@/components/shared/LocationHelp'
import { opportunitiesService } from '@/services/opportunitiesService'
import { getErrorMessage } from '@/services/api'
import type { OpportunityActivityResponse } from '@/types/activity.types'
import { useActivityTypeStore } from '@/store/useActivityTypeStore'

// Map well-known type names to icons; everything else falls back to a generic icon.
const wellKnownIcons: Record<string, typeof Phone> = {
  Call: Phone,
  Message: MessageSquare,
  Meeting: Calendar,
}

function iconFor(type: string | null | undefined): typeof Phone {
  if (!type) return ListChecks
  return wellKnownIcons[type] ?? ListChecks
}

// Subject is now optional: users can save an activity with just a type and
// optionally images + location.
const schema = z.object({
  activityTypeId: z.number().int().positive('Please choose an activity type'),
  subject: z.string().max(200, 'Subject must be 200 characters or fewer').optional(),
})
type FormValues = z.infer<typeof schema>

const MAX_IMAGES = 6
const MAX_IMAGE_BYTES = 5 * 1024 * 1024 // 5 MB per file

interface StagedImage {
  id: string
  file: File
  previewUrl: string
}

function reverseGeocode(lat: number, lng: number): Promise<string> {
  return fetch(
    `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&zoom=16&addressdetails=1`,
    { headers: { 'Accept-Language': 'en' } },
  )
    .then((res) => res.json())
    .then((data) => {
      const a = data.address
      if (!a) return data.display_name ?? `${lat.toFixed(4)}, ${lng.toFixed(4)}`
      const parts = [
        a.road && `${a.house_number ? a.house_number + ' ' : ''}${a.road}`,
        a.neighbourhood || a.suburb || a.quarter,
        a.village || a.town || a.city || a.municipality,
        a.state || a.region,
        a.country,
      ].filter(Boolean)
      return parts.join(', ') || data.display_name || `${lat.toFixed(4)}, ${lng.toFixed(4)}`
    })
    .catch(() => `${lat.toFixed(4)}, ${lng.toFixed(4)}`)
}

interface ActivityLogProps {
  opportunityId: string
  dealStatus?: string
}

export function ActivityLog({ opportunityId, dealStatus }: ActivityLogProps) {
  const isClosed = dealStatus === 'Won' || dealStatus === 'Lost'
  const [activities, setActivities] = useState<OpportunityActivityResponse[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [open, setOpen] = useState(false)

  const [locationName, setLocationName] = useState('')
  const [locationLoading, setLocationLoading] = useState(false)
  const [locationError, setLocationError] = useState('')
  const [helpOpen, setHelpOpen] = useState(false)

  // Staged images selected for upload. Each gets a blob: preview URL we
  // revoke on remove/close to avoid memory leaks.
  const [images, setImages] = useState<StagedImage[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const [uploadPercent, setUploadPercent] = useState(0)
  const [isDragging, setIsDragging] = useState(false)

  // Lightbox: list of attachments to show + current index within that list.
  const [viewer, setViewer] = useState<{ list: OpportunityActivityResponse['attachments']; index: number } | null>(null)
  const viewerImages = viewer?.list ?? []
  const viewerImage = viewer && viewer.list ? viewer.list[viewer.index] : null

  const activeTypes = useActivityTypeStore((s) => s.active)
  const fetchActiveTypes = useActivityTypeStore((s) => s.fetchActive)

  useEffect(() => {
    void fetchActiveTypes()
  }, [fetchActiveTypes])

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { activityTypeId: 0, subject: '' },
  })

  // When the active types load, default-select the first one (mirrors prior UX
  // where Call was preselected). The user can change before submitting.
  useEffect(() => {
    if (activeTypes.length > 0 && form.getValues('activityTypeId') === 0) {
      form.setValue('activityTypeId', activeTypes[0].id)
    }
  }, [activeTypes, form])

  useEffect(() => {
    opportunitiesService
      .getActivities(opportunityId)
      .then((res) => setActivities(Array.isArray(res.data.items) ? res.data.items : []))
      .catch(() => {})
      .finally(() => setIsLoading(false))
  }, [opportunityId])

  const detectLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser')
      return
    }
    setLocationLoading(true)
    setLocationError('')
    setLocationName('')
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const name = await reverseGeocode(position.coords.latitude, position.coords.longitude)
          setLocationName(name)
        } catch {
          setLocationError('Could not determine location name')
        } finally {
          setLocationLoading(false)
        }
      },
      (err) => {
        setLocationLoading(false)
        switch (err.code) {
          case err.PERMISSION_DENIED:
            setLocationError('Location permission denied. Please allow location access.')
            break
          case err.POSITION_UNAVAILABLE:
            setLocationError('Location information is unavailable.')
            break
          case err.TIMEOUT:
            setLocationError('Location request timed out.')
            break
          default:
            setLocationError('Could not get your location.')
        }
        setHelpOpen(true)
      },
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }, [])

  useEffect(() => {
    if (open) {
      detectLocation()
    } else {
      setLocationName('')
      setLocationError('')
      setLocationLoading(false)
      // Release any blob: URLs we created for previews.
      setImages((prev) => {
        prev.forEach((p) => URL.revokeObjectURL(p.previewUrl))
        return []
      })
      setIsUploading(false)
      setUploadPercent(0)
    }
  }, [open, detectLocation])

  // Release object URLs on unmount as a final safety net.
  useEffect(() => {
    return () => {
      images.forEach((p) => URL.revokeObjectURL(p.previewUrl))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const addFiles = useCallback(
    (incoming: FileList | File[]) => {
      const list = Array.from(incoming)
      const remaining = MAX_IMAGES - images.length
      if (remaining <= 0) {
        toast.error(`You can attach up to ${MAX_IMAGES} images.`)
        return
      }
      const accepted: StagedImage[] = []
      for (const f of list.slice(0, remaining)) {
        if (!f.type.startsWith('image/')) {
          toast.error(`${f.name} is not an image and was skipped.`)
          continue
        }
        if (f.size > MAX_IMAGE_BYTES) {
          toast.error(`${f.name} exceeds 5MB and was skipped.`)
          continue
        }
        accepted.push({
          id: `${f.name}-${f.size}-${f.lastModified}-${Math.random().toString(36).slice(2, 6)}`,
          file: f,
          previewUrl: URL.createObjectURL(f),
        })
      }
      if (accepted.length > 0) {
        setImages((prev) => [...prev, ...accepted])
      }
    },
    [images.length],
  )

  const removeImage = (id: string) => {
    setImages((prev) => {
      const target = prev.find((p) => p.id === id)
      if (target) URL.revokeObjectURL(target.previewUrl)
      return prev.filter((p) => p.id !== id)
    })
  }

  const onDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragging(false)
    if (event.dataTransfer.files?.length) {
      addFiles(event.dataTransfer.files)
    }
  }

  const isSubmitting = form.formState.isSubmitting || isUploading

  const onSubmit = async (values: FormValues) => {
    if (isSubmitting) return // prevent duplicate submissions
    if (!locationName) {
      if (!locationLoading) setLocationError('Location is required. Please allow location access.')
      setHelpOpen(true)
      return
    }
    const trimmedSubject = values.subject?.trim() ?? ''
    try {
      const res = await opportunitiesService.createActivity(opportunityId, {
        activityTypeId: values.activityTypeId,
        subject: trimmedSubject.length > 0 ? trimmedSubject : undefined,
        location: locationName,
      })

      let created = res.data
      if (images.length > 0) {
        setIsUploading(true)
        setUploadPercent(0)
        try {
          const uploadRes = await opportunitiesService.uploadActivityAttachments(
            opportunityId,
            created.id,
            images.map((i) => i.file),
            (loaded, total) => {
              if (total > 0) setUploadPercent(Math.round((loaded / total) * 100))
            },
          )
          created = { ...created, attachments: uploadRes.data }
        } catch (uploadErr) {
          const detail = getErrorMessage(uploadErr)
          // Detect the specific "Supabase Storage is not configured" error from
          // the backend so the admin (or whoever sees the toast) knows it's a
          // one-time setup issue rather than a transient upload bug.
          if (detail.toLowerCase().includes('supabase storage is not configured')) {
            toast.error(
              'Activity saved, but image uploads are not enabled. Ask your admin to finish Supabase Storage setup (' +
                detail +
                ').',
              { duration: 10_000 },
            )
          } else {
            toast.error(`Activity saved, but upload failed: ${detail}`, { duration: 8_000 })
          }
        } finally {
          setIsUploading(false)
        }
      }

      setActivities((prev) => [created, ...prev])
      images.forEach((i) => URL.revokeObjectURL(i.previewUrl))
      setImages([])
      form.reset({ activityTypeId: activeTypes[0]?.id ?? 0, subject: '' })
      setOpen(false)
      toast.success('Activity logged')
    } catch (error) {
      toast.error(getErrorMessage(error))
      setHelpOpen(true)
    }
  }

  const handleLocationGranted = () => {
    setHelpOpen(false)
    detectLocation()
  }

  // Aggregate every attachment across every activity on this deal. Activities
  // come back newest-first from the backend, so flatMap preserves that
  // ordering without us tracking timestamps separately. Drives the deal-level
  // "Photos" section so users can browse all images without scrolling each
  // activity row.
  const allPhotos = activities.flatMap((a) => a.attachments ?? [])

  return (
    <>
      {/* ── Photos (deal-level) ──────────────────────────────────────────── */}
      {allPhotos.length > 0 && (
        <Card className="mb-4">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-base">Photos</CardTitle>
            <span className="text-xs text-muted-foreground">
              {allPhotos.length} image{allPhotos.length === 1 ? '' : 's'}
            </span>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {allPhotos.slice(0, 8).map((att, idx) => (
                <button
                  key={att.id}
                  type="button"
                  onClick={() => setViewer({ list: allPhotos, index: idx })}
                  className="group relative h-20 w-20 overflow-hidden rounded-md border bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  title={att.fileName}
                >
                  <img
                    src={att.fileUrl}
                    alt={att.fileName}
                    className="h-full w-full object-cover transition-transform group-hover:scale-105"
                  />
                </button>
              ))}
              {allPhotos.length > 8 && (
                <button
                  type="button"
                  onClick={() => setViewer({ list: allPhotos, index: 8 })}
                  className="flex h-20 w-20 items-center justify-center rounded-md border bg-muted text-sm font-semibold text-muted-foreground hover:bg-accent"
                >
                  +{allPhotos.length - 8}
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => setViewer({ list: allPhotos, index: 0 })}
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary underline-offset-2 hover:underline focus-visible:underline focus-visible:outline-none"
            >
              <ImageIcon className="h-3 w-3" />
              View all images
            </button>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Activity Log</CardTitle>
          {!isClosed && (
            <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
              <Plus className="h-4 w-4 mr-1" /> Log Activity
            </Button>
          )}
        </CardHeader>
        <CardContent>
          {isClosed && (
            <div className="mb-3 flex items-start gap-2 rounded-md border border-muted bg-muted/40 px-3 py-2 text-sm text-muted-foreground">
              <Lock className="h-4 w-4 mt-0.5 flex-shrink-0" />
              <span>
                This deal is already marked as <strong>{dealStatus}</strong>. New activities can no longer be added to a closed deal.
              </span>
            </div>
          )}
          {isLoading ? (
            <p className="text-sm text-muted-foreground">Loading...</p>
          ) : activities.length === 0 ? (
            <p className="text-sm text-muted-foreground">No activities yet</p>
          ) : (
            <div className="space-y-3">
              {activities.map((a) => {
                const displayType = a.activityTypeName ?? a.type
                const Icon = iconFor(displayType)
                const atts = a.attachments ?? []
                return (
                  <div key={a.id} className="flex gap-3">
                    <div className="flex-shrink-0 h-8 w-8 rounded-full bg-muted flex items-center justify-center">
                      <Icon className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="min-w-0 flex-1">
                      {a.subject && <p className="text-sm font-medium">{a.subject}</p>}
                      {atts.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setViewer({ list: atts, index: 0 })}
                          className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-primary underline-offset-2 hover:underline focus-visible:underline focus-visible:outline-none"
                        >
                          <ImageIcon className="h-3 w-3" />
                          {atts.length === 1 ? 'View image' : `View images (${atts.length})`}
                        </button>
                      )}
                      {a.location && (
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                          <MapPin className="h-3 w-3" /> {a.location}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        {displayType} · {format(new Date(a.timestamp), 'MMM d, yyyy h:mm a')}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          className="sm:max-w-sm"
        >
          <DialogHeader>
            <DialogTitle>Log Activity</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="activityTypeId" render={({ field }) => (
                <FormItem>
                  <FormLabel>Type</FormLabel>
                  <Select
                    onValueChange={(v) => field.onChange(Number(v))}
                    value={field.value ? String(field.value) : ''}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select activity type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {activeTypes.length === 0 ? (
                        <SelectItem value="0" disabled>
                          No active types — set up Activity Types
                        </SelectItem>
                      ) : (
                        activeTypes.map((t) => (
                          <SelectItem key={t.id} value={String(t.id)}>
                            {t.name}
                            {t.category ? ` · ${t.category}` : ''}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="subject" render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Subject <span className="text-xs font-normal text-muted-foreground">(optional)</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Add a short note (optional)"
                      {...field}
                      value={field.value ?? ''}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              {/* Image upload */}
              <div className="space-y-1.5">
                <label className="text-sm font-medium">
                  Photos <span className="text-xs font-normal text-muted-foreground">(up to {MAX_IMAGES})</span>
                </label>
                <div
                  className={`rounded-md border-2 border-dashed px-3 py-3 text-center transition-colors ${
                    isDragging ? 'border-primary bg-primary/5' : 'border-muted-foreground/25 bg-muted/20'
                  }`}
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={onDrop}
                >
                  <input
                    id="activity-file-input"
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.length) addFiles(e.target.files)
                      e.target.value = ''
                    }}
                  />
                  <p className="text-xs text-muted-foreground">
                    Drag and drop images here, or{' '}
                    <label htmlFor="activity-file-input" className="cursor-pointer font-semibold text-primary underline">
                      browse
                    </label>
                    .
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">PNG, JPG, WEBP up to 5MB each.</p>
                </div>
                {images.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {images.map((img) => (
                      <div key={img.id} className="relative h-16 w-16 overflow-hidden rounded border bg-muted">
                        <img src={img.previewUrl} alt={img.file.name} className="h-full w-full object-cover" />
                        <button
                          type="button"
                          className="absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-black/60 text-white"
                          onClick={() => removeImage(img.id)}
                          aria-label="Remove image"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                {isUploading && (
                  <div className="space-y-1">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full bg-primary transition-all"
                        style={{ width: `${uploadPercent}%` }}
                      />
                    </div>
                    <p className="text-[10px] text-muted-foreground">Uploading… {uploadPercent}%</p>
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium">Location</label>
                <div className="flex items-center gap-2 rounded-md border px-3 py-2 min-h-[40px]">
                  {locationLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">Detecting location...</span>
                    </>
                  ) : locationName ? (
                    <>
                      <MapPin className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                      <span className="text-sm">{locationName}</span>
                    </>
                  ) : (
                    <>
                      <MapPin className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                      <span className="text-sm text-muted-foreground">Location unavailable</span>
                    </>
                  )}
                </div>
                {locationError && (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium text-destructive">{locationError}</p>
                      <Button type="button" variant="link" size="sm" className="h-auto p-0 text-xs" onClick={detectLocation}>
                        Retry
                      </Button>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="w-full gap-1.5"
                      onClick={() => setHelpOpen(true)}
                    >
                      <HelpCircle className="h-3.5 w-3.5" />
                      Show me how to enable location
                    </Button>
                  </div>
                )}
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={isSubmitting}>
                  Cancel
                </Button>
                <Button type="submit" disabled={locationLoading || isSubmitting}>
                  {isUploading ? `Uploading… ${uploadPercent}%` : isSubmitting ? 'Saving…' : 'Log'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <LocationHelpModal
        open={helpOpen}
        onOpenChange={setHelpOpen}
        onLocationGranted={handleLocationGranted}
      />

      {/* Image lightbox — opened by clicking "View image" on an activity */}
      <Dialog
        open={!!viewer}
        onOpenChange={(o) => {
          if (!o) setViewer(null)
        }}
      >
        <DialogContent className="max-w-3xl p-0 overflow-hidden bg-black/95">
          {viewerImage && (
            <>
              <DialogHeader className="px-4 py-2 flex flex-row items-center justify-between space-y-0 border-b border-white/10">
                <DialogTitle className="text-sm font-medium text-white truncate pr-10">
                  {viewerImage.fileName}
                  {viewerImages.length > 1 ? (
                    <span className="ml-2 text-xs font-normal text-white/60">
                      {(viewer?.index ?? 0) + 1} / {viewerImages.length}
                    </span>
                  ) : null}
                </DialogTitle>
              </DialogHeader>
              <div className="relative flex items-center justify-center min-h-[60vh] max-h-[80vh]">
                <img
                  src={viewerImage.fileUrl}
                  alt={viewerImage.fileName}
                  className="max-h-[80vh] max-w-full object-contain"
                />
                {viewerImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setViewer((v) =>
                          v ? { list: v.list, index: (v.index - 1 + (v.list?.length ?? 0)) % (v.list?.length ?? 1) } : v,
                        )
                      }
                      className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white/90 hover:bg-black/70"
                      aria-label="Previous"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setViewer((v) =>
                          v ? { list: v.list, index: (v.index + 1) % (v.list?.length ?? 1) } : v,
                        )
                      }
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white/90 hover:bg-black/70"
                      aria-label="Next"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>
              <div className="px-4 py-2 flex items-center justify-between text-xs text-white/70 border-t border-white/10">
                <span className="truncate pr-2">{viewerImage.fileName}</span>
                <a
                  href={viewerImage.fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-white hover:underline"
                >
                  Open in new tab
                </a>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
