import { useState } from 'react';
import { Play } from 'lucide-react';
import { youtubeEmbed, youtubeThumbnail } from '../lib/youtube';

// Privacy-enhanced (youtube-nocookie) embed, only loaded after the visitor presses play.
export default function VideoCard({ video }) {
  const [playing, setPlaying] = useState(false);
  return (
    <article className="video-card">
      <div className="video-frame">
        {playing ? (
          <iframe src={youtubeEmbed(video.youtube_video_id)} title={video.title}
            allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen />
        ) : (
          <button className="video-poster vf-hover" onClick={() => setPlaying(true)} aria-label={`Play ${video.title}`}>
            <img src={video.thumbnail_url || youtubeThumbnail(video.youtube_video_id)} alt="" loading="lazy" decoding="async" />
            <span className="play"><Play size={26} fill="currentColor" /></span>
          </button>
        )}
      </div>
      <h3>{video.title}</h3>
      {video.category && <span className="video-cat">{video.category}</span>}
      {video.description && <p>{video.description}</p>}
    </article>
  );
}
