import { useId } from 'react';

// The badge in its original colours, with its artwork carved in: the light shapes become a
// heightmap that is pressed into the black disc and lit from the top-left.
export default function CarvedLogo({ className = '' }: { className?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const carve = `carve-${id}`;
  const disc = `disc-${id}`;

  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs>
        <filter id={carve} x="0" y="0" width="100" height="100" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          {/* Logo → heightmap: bright artwork becomes the cut. */}
          <feImage href="/logo.jpeg" x="0" y="0" width="100" height="100" preserveAspectRatio="xMidYMid slice" result="logo" />
          <feColorMatrix in="logo" type="luminanceToAlpha" result="lum" />
          <feComponentTransfer in="lum" result="mask">
            <feFuncA type="linear" slope="1.8" intercept="-0.25" />
          </feComponentTransfer>
          <feGaussianBlur in="mask" stdDeviation="0.35" result="height" />

          {/* Negative surface scale presses the artwork in. k1 = 1/sin(elevation) keeps flat areas at their original colour. */}
          <feDiffuseLighting in="height" surfaceScale="-2.5" diffuseConstant="1" lightingColor="#fff" result="light">
            <feDistantLight azimuth="225" elevation="50" />
          </feDiffuseLighting>
          <feComposite in="logo" in2="light" operator="arithmetic" k1="1.305" k2="0" k3="0" k4="0" />
        </filter>

        <clipPath id={disc}>
          <circle cx="50" cy="50" r="50" />
        </clipPath>
      </defs>

      <g clipPath={`url(#${disc})`}>
        <rect width="100" height="100" filter={`url(#${carve})`} />
      </g>
    </svg>
  );
}
