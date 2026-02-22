/**
 * Share button with native share API and clipboard fallback
 * Uses Web Share API on mobile, clipboard copy on desktop
 */

'use client'

import { useState } from 'react'
import { Share2, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { haptics } from '@/lib/utils/haptics'

interface ShareButtonProps {
  slug: string
  title: string
}

export function ShareButton({ slug, title }: ShareButtonProps) {
  const [copied, setCopied] = useState(false)

  const handleShare = async () => {
    const url = `${window.location.origin}/explain/${slug}`

    // Try native share API first (mobile)
    if (navigator.share) {
      try {
        await navigator.share({ title, url })
        // Success toast + haptic after native share
        haptics.success()
        toast.success('Shared successfully!', {
          description: 'Link shared via native share',
          duration: 3000,
        })
      } catch (err) {
        // User cancelled or share failed
        if ((err as Error).name !== 'AbortError') {
          console.log('Share failed:', err)
          toast.error('Share failed', {
            description: 'Could not share via native API',
          })
        }
        // Don't show error toast for user cancellation (AbortError)
      }
    } else {
      // Fallback to clipboard (desktop)
      try {
        await navigator.clipboard.writeText(url)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)

        // Success toast + haptic for clipboard copy
        haptics.success()
        toast.success('Link copied!', {
          description: 'Share link copied to clipboard',
          duration: 3000,
        })
      } catch (err) {
        console.error('Failed to copy to clipboard:', err)
        toast.error('Copy failed', {
          description: 'Could not copy link to clipboard',
        })
      }
    }
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleShare}
      className="gap-2"
      aria-label="Share this explanation"
    >
      {copied ? (
        <>
          <Check className="w-4 h-4" />
          Copied!
        </>
      ) : (
        <>
          <Share2 className="w-4 h-4" />
          Share
        </>
      )}
    </Button>
  )
}
