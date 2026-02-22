import { ImageResponse } from 'next/og'

export const size = { width: 32, height: 32 }
export const contentType = 'image/png'

export default function Icon() {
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
          borderRadius: '4px',
          position: 'relative',
        }}
      >
        {/* All circles as siblings with absolute positioning */}
        {/* Expert (Rose) - innermost */}
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            backgroundColor: '#E11D48',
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
            width: '14px',
            height: '14px',
            borderRadius: '50%',
            border: '1.5px solid #3B82F6',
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
            width: '20px',
            height: '20px',
            borderRadius: '50%',
            border: '1.5px solid #F59E0B',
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
            width: '26px',
            height: '26px',
            borderRadius: '50%',
            border: '1.5px solid #14B8A6',
            display: 'flex',
          }}
        />
      </div>
    ),
    { ...size }
  )
}
