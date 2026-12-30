import React, { useMemo } from 'react';
import { formatStreamPlayDescription } from '../utils/feedDescriptionHelpers';

interface StreamEpisodeMetadataProps {
  description?: string | null;
  metadataClassName?: string;
  notesClassName?: string;
  showMetadata?: boolean;
}

const StreamEpisodeMetadata: React.FC<StreamEpisodeMetadataProps> = ({
  description,
  metadataClassName = 'stream-metadata',
  notesClassName = 'stream-description',
  showMetadata = true
}) => {
  const { metadataLine, notes } = useMemo(
    () => formatStreamPlayDescription(description),
    [description]
  );

  const visibleMetadata = showMetadata ? metadataLine : '';
  if (!visibleMetadata && !notes) return null;

  return (
    <>
      {visibleMetadata && <p className={metadataClassName}>{visibleMetadata}</p>}
      {notes && <p className={notesClassName}>{notes}</p>}
    </>
  );
};

export default StreamEpisodeMetadata;
