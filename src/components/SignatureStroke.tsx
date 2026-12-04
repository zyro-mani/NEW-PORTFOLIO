import React from 'react';
import { motion } from 'framer-motion';

export interface SignatureStrokeProps {
  svg: React.ReactNode;
  duration?: number;
  delay?: number;
  strokeColor?: string;
  strokeWidth?: number;
  onComplete?: () => void;
}

const SHAPE_COMPONENTS: Record<string, any> = {
  path: motion.path,
  line: motion.line,
  polyline: motion.polyline,
  polygon: motion.polygon,
  rect: motion.rect,
  circle: motion.circle,
  ellipse: motion.ellipse,
};

export const SignatureStroke: React.FC<SignatureStrokeProps> = ({
  svg,
  duration = 1.8,
  delay = 0,
  strokeColor,
  strokeWidth,
  onComplete,
}) => {
  const callbackState = React.useRef({
    completedCount: 0,
    totalShapes: 0,
    onComplete,
  });

  React.useEffect(() => {
    callbackState.current.onComplete = onComplete;
  }, [onComplete]);

  const countDrawableShapes = React.useCallback((node: React.ReactNode): number => {
    if (!React.isValidElement(node)) {
      return 0;
    }

    const { type } = node;
    const props = node.props as { children?: React.ReactNode };
    const currentCount =
      typeof type === 'string' && SHAPE_COMPONENTS[type] ? 1 : 0;

    if (!props.children) {
      return currentCount;
    }

    return (
      currentCount +
      React.Children.toArray(props.children).reduce<number>(
        (total, child) => total + countDrawableShapes(child),
        0
      )
    );
  }, []);

  const totalShapes = React.useMemo(() => countDrawableShapes(svg), [countDrawableShapes, svg]);

  React.useEffect(() => {
    callbackState.current.totalShapes = totalShapes;
    callbackState.current.completedCount = 0;
  }, [totalShapes, svg]);

  const resolveShapeLength = (type: string, props: Record<string, unknown>) => {
    switch (type) {
      case 'line': {
        const x1 = Number(props.x1 ?? 0);
        const y1 = Number(props.y1 ?? 0);
        const x2 = Number(props.x2 ?? 0);
        const y2 = Number(props.y2 ?? 0);
        return Math.hypot(x2 - x1, y2 - y1);
      }
      case 'rect': {
        const width = Number(props.width ?? 0);
        const height = Number(props.height ?? 0);
        return 2 * (width + height);
      }
      case 'circle': {
        const radius = Number(props.r ?? 0);
        return 2 * Math.PI * radius;
      }
      case 'ellipse': {
        const rx = Number(props.rx ?? 0);
        const ry = Number(props.ry ?? 0);
        return 2 * Math.PI * Math.sqrt((rx * rx + ry * ry) / 2);
      }
      case 'polyline':
      case 'polygon': {
        const points = String(props.points ?? '')
          .trim()
          .split(/\s+/)
          .map((point) => point.split(',').map(Number))
          .filter((point) => point.length === 2 && point.every((value) => !Number.isNaN(value)));

        if (points.length < 2) {
          return 0;
        }

        let length = 0;
        for (let index = 1; index < points.length; index += 1) {
          const [x1, y1] = points[index - 1];
          const [x2, y2] = points[index];
          length += Math.hypot(x2 - x1, y2 - y1);
        }

        if (type === 'polygon') {
          const [firstX, firstY] = points[0];
          const [lastX, lastY] = points[points.length - 1];
          length += Math.hypot(firstX - lastX, firstY - lastY);
        }

        return length;
      }
      default:
        return 1200;
    }
  };

  const transformSvgNode = (node: React.ReactNode): React.ReactNode => {
    if (!React.isValidElement(node)) {
      return node;
    }

    const { type, props } = node;

    // Check if the current element is a standard drawable SVG shape
    if (typeof type === 'string' && SHAPE_COMPONENTS[type]) {
      const MotionComponent = SHAPE_COMPONENTS[type];
      const drawableProps = props as Record<string, unknown>;
      const shapeLength = resolveShapeLength(type, drawableProps);
      
      return (
        <MotionComponent
          {...props}
          {...(strokeColor ? { stroke: strokeColor } : {})}
          {...(strokeWidth !== undefined ? { strokeWidth } : {})}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          initial={{
            strokeDasharray: shapeLength,
            strokeDashoffset: shapeLength,
          }}
          animate={{
            strokeDasharray: shapeLength,
            strokeDashoffset: 0,
          }}
          transition={{
            duration,
            delay,
            ease: 'easeInOut',
          }}
          onAnimationComplete={() => {
            const currentCallback = callbackState.current.onComplete;
            callbackState.current.completedCount += 1;

            if (
              currentCallback &&
              callbackState.current.completedCount >= callbackState.current.totalShapes
            ) {
              currentCallback();
            }
          }}
        />
      );
    }

    // Recursively process children of container nodes (g, svg, etc.)
    if (props.children) {
      const children = React.Children.map(props.children, (child) =>
        transformSvgNode(child)
      );
      return React.cloneElement(node, { ...props }, children);
    }

    return node;
  };

  return <>{transformSvgNode(svg)}</>;
};
