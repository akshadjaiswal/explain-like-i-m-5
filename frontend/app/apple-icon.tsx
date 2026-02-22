import { ImageResponse } from 'next/og'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #66A5AD 0%, #C4DFE6 100%)',
          position: 'relative',
        }}
      >
        {/* All elements as siblings with absolute positioning */}
        {/* Expert (Rose) - innermost */}
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '48px',
            height: '48px',
            borderRadius: '50%',
            backgroundColor: '#E11D48',
            opacity: 0.9,
            display: 'flex',
          }}
        />

        {/* Advanced (Blue) */}
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '88px',
            height: '88px',
            borderRadius: '50%',
            border: '6px solid #3B82F6',
            opacity: 0.8,
            display: 'flex',
          }}
        />

        {/* Intermediate (Amber) */}
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '128px',
            height: '128px',
            borderRadius: '50%',
            border: '6px solid #F59E0B',
            opacity: 0.7,
            display: 'flex',
          }}
        />

        {/* Beginner (Teal) - outermost */}
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '168px',
            height: '168px',
            borderRadius: '50%',
            border: '6px solid #14B8A6',
            opacity: 0.6,
            display: 'flex',
          }}
        />

        {/* Central "E" */}
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            fontSize: '64px',
            fontWeight: 'bold',
            fontFamily: 'monospace',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          E
        </div>
      </div>
    ),
    { ...size }
  )
}
