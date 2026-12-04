import React from 'react';

import { CinematicLoader } from './loader/CinematicLoader';

interface IdentityRevealLoaderProps {
  onComplete: () => void;
}

export const IdentityRevealLoader: React.FC<IdentityRevealLoaderProps> = ({
  onComplete,
}) => <CinematicLoader onComplete={onComplete} />;
