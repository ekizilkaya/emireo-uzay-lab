import type { ReactNode, RefObject } from 'react';
import { tr } from '../i18n/tr';

/** 3B sahne kutusu; WebGL yoksa sahne yerine açıklama gösterir */
export function Stage3D({
  stage,
  className = '',
  children,
  ...rest
}: {
  stage: { ref: RefObject<HTMLDivElement>; failed: boolean };
  className?: string;
  children?: ReactNode;
} & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div ref={stage.ref} className={`stage3d ${className}`} {...rest}>
      {stage.failed && <p className="stage3d-fail panel">{tr.no3d}</p>}
      {children}
    </div>
  );
}
