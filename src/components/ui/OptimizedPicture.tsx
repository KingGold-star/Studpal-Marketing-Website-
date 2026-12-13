import React from 'react';
import {
  getOptimizedDefaultSizes,
  getOptimizedWebpSrcSet,
} from '../../utils/imageOptimization';

export interface OptimizedPictureProps
  extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src: string;
  alt: string;
  sizes?: string;
  pictureClassName?: string;
  fetchPriority?: 'high' | 'low' | 'auto';
}

/**
 * Renders a progressive <picture> element with pre-generated responsive WebP
 * sources and an <img> fallback to the original PNG/JPG asset.
 */
export function OptimizedPicture({
  src,
  alt,
  width,
  height,
  sizes,
  loading = 'lazy',
  decoding = 'async',
  fetchPriority,
  referrerPolicy = 'no-referrer',
  className,
  pictureClassName,
  ...rest
}: OptimizedPictureProps) {
  const webpSrcSet = getOptimizedWebpSrcSet(src);
  const resolvedSizes = sizes ?? getOptimizedDefaultSizes(src);

  if (!webpSrcSet) {
    return (
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={loading}
        decoding={decoding}
        fetchPriority={fetchPriority}
        referrerPolicy={referrerPolicy}
        className={className}
        {...rest}
      />
    );
  }

  return (
    <picture className={pictureClassName}>
      <source
        type="image/webp"
        srcSet={webpSrcSet}
        sizes={webpSrcSet.includes('w') ? resolvedSizes : undefined}
      />
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={loading}
        decoding={decoding}
        fetchPriority={fetchPriority}
        referrerPolicy={referrerPolicy}
        className={className}
        {...rest}
      />
    </picture>
  );
}
