import React, { useState, useEffect } from 'react';
import { useMusic } from '../context/MusicContext';
import { ListMusic, Play, Pause, ArrowLeft, Heart, Download, Check, Music, Search, X } from 'lucide-react';

const PLAYLIST_FALLBACK_COVERS = {
  Ganesh: 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&w=800&q=80',
  Mahalakshmi: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=800&q=80',
  Vishnu: 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=800&q=80',
  Muruga: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
  Maia: 'https://images.unsplash.com/photo-1519834785169-98be25ec3f84?auto=format&fit=crop&w=800&q=80',
  Meditation: 'https://images.unsplash.com/photo-1512438248247-f0f2a5a8b7f0?auto=format&fit=crop&w=800&q=80',
  'Daily Meditation': 'https://images.unsplash.com/photo-1499209974431-9dac3ada00d7?auto=format&fit=crop&w=800&q=80',
  Mantra: 'https://images.unsplash.com/photo-1528319725582-ddc09f38b617?auto=format&fit=crop&w=800&q=80'
};

export const PlaylistsView = () => {
  const {
    playlists,
    songs,
    currentTrack,
    isPlaying,
    playTrack,
    toggleLikedSong,
    downloadedTrackIds,
    downloadTrack,
    activeSearch,
    setActiveSearch
  } = useMusic();

  const [activePlaylist, setActivePlaylist] = useState(null);
  const [inPlaylistSearch, setInPlaylistSearch] = useState('');
  const [visibleCount, setVisibleCount] = useState(50);

  const getFallbackCover = (name) =>
    PLAYLIST_FALLBACK_COVERS[name] ||
    'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=800&q=80';

  const matchesTokens = (text, tokens) => {
    if (!tokens || tokens.length === 0) return true;
    const hay = (text || '').toLowerCase();
    return tokens.every((tok) => hay.includes(tok));
  };

  useEffect(() => {
    setVisibleCount(50);
  }, [activeSearch, inPlaylistSearch, activePlaylist]);

  useEffect(() => {
    if (activeSearch) {
      setInPlaylistSearch('');
    }
  }, [activeSearch]);

  // ── 1. SINGLE OPENED PLAYLIST VIEW ──
  if (activePlaylist) {
    // Support both the in-playlist search input AND the top Header search input
    const combinedQueryRaw = (inPlaylistSearch.trim() || (activeSearch || '').trim());
    const tokens = combinedQueryRaw ? combinedQueryRaw.toLowerCase().split(/\s+/).filter(Boolean) : [];

    const allSongsInThisPlaylist = songs.filter((s) => s.category === activePlaylist.name);
    const playlistSongs = allSongsInThisPlaylist.filter((s) =>
      matchesTokens(`${s.title || ''} ${s.artist || ''} ${s.category || ''} ${s.album || ''}`, tokens)
    );

    // Check if the query matches songs in OTHER playlists (e.g. user typed "muruga" in top bar while inside Ganesh)
    const crossPlaylistMatches = tokens.length > 0
      ? songs.filter(
          (s) =>
            s.category !== activePlaylist.name &&
            matchesTokens(`${s.title || ''} ${s.artist || ''} ${s.category || ''} ${s.album || ''}`, tokens)
        )
      : [];

    return (
      <div className="p-4 sm:p-6 md:p-8 space-y-5 sm:space-y-6 max-w-7xl mx-auto pb-32 animate-fadeIn">
        {/* Back Button + Playlist Hero Header */}
        <div className="hero-banner-card relative rounded-3xl overflow-hidden border border-amber-500/35 p-4 sm:p-6 md:p-8 shadow-2xl bg-gradient-to-r from-[#25081E] via-[#3A0C2E] to-[#12071F]">
          <button
            type="button"
            onClick={() => {
              setActivePlaylist(null);
              setInPlaylistSearch('');
              setVisibleCount(50);
            }}
            className="mb-5 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-extrabold cursor-pointer transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Playlists ({playlists.length})</span>
          </button>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            <img
              src={activePlaylist.cover || getFallbackCover(activePlaylist.name)}
              alt={activePlaylist.name}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = getFallbackCover(activePlaylist.name);
              }}
              className="w-32 h-32 md:w-40 md:h-40 rounded-2xl object-cover border-2 border-amber-400/60 shadow-2xl flex-shrink-0"
            />
            <div className="space-y-3 text-center sm:text-left flex-1">
              <span className="inline-block px-3 py-1 rounded-full bg-amber-400/25 text-amber-300 font-extrabold text-[10px] uppercase tracking-widest border border-amber-400/40">
                DIVINE PLAYLIST
              </span>
              <h1 className="font-heading font-extrabold text-2xl md:text-4xl text-white">
                {activePlaylist.name}
              </h1>
              <p className="text-slate-300 text-xs md:text-sm font-semibold">
                {playlistSongs.length} {playlistSongs.length === 1 ? 'Song' : 'Songs'}
                {tokens.length > 0 ? ` matching "${combinedQueryRaw}"` : ' • Happy Shambala Sacred Collection'}
              </p>
              {playlistSongs.length > 0 && (
                <div className="pt-1 flex justify-center sm:justify-start">
                  <button
                    type="button"
                    onClick={() => playTrack(playlistSongs[0], playlistSongs)}
                    className="btn-primary btn-crimson py-2.5 px-7 text-xs md:text-sm font-extrabold flex items-center gap-2 shadow-xl cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-white" />
                    <span>Play All ({playlistSongs.length})</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Search Bar inside Opened Playlist */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-amber-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={inPlaylistSearch || activeSearch}
              onChange={(e) => {
                const val = e.target.value;
                setInPlaylistSearch(val);
                if (activeSearch) setActiveSearch('');
              }}
              placeholder={`Search songs in ${activePlaylist.name}...`}
              aria-label={`Search songs in ${activePlaylist.name}`}
              className="w-full bg-white/10 hover:bg-white/15 focus:bg-white/15 text-white placeholder-slate-400 text-xs sm:text-sm font-semibold rounded-full pl-11 pr-9 py-2.5 border border-amber-500/35 outline-none focus:border-amber-400 transition-all shadow-sm"
            />
            {(inPlaylistSearch || activeSearch) && (
              <button
                type="button"
                onClick={() => {
                  setInPlaylistSearch('');
                  setActiveSearch('');
                }}
                title="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-amber-500/20 hover:bg-amber-500/35 text-amber-400 flex items-center justify-center cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {crossPlaylistMatches.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setActiveSearch(combinedQueryRaw);
                setInPlaylistSearch('');
                setActivePlaylist(null);
              }}
              className="px-4 py-2 rounded-full bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-400 text-xs font-extrabold cursor-pointer transition-all self-start sm:self-auto"
            >
              🔍 Search "{combinedQueryRaw}" across all Playlists ({crossPlaylistMatches.length} more songs) →
            </button>
          )}
        </div>

        {/* Playlist Songs List */}
        {playlistSongs.length === 0 ? (
          <div className="glass-panel p-8 sm:p-10 rounded-3xl border border-amber-500/20 text-center space-y-3">
            <Music className="w-10 h-10 text-amber-400 mx-auto opacity-80" />
            {tokens.length > 0 ? (
              <>
                <h3 className="font-heading font-bold text-lg text-white">
                  No songs matching "{combinedQueryRaw}" in {activePlaylist.name}
                </h3>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setInPlaylistSearch('');
                      setActiveSearch('');
                    }}
                    className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-extrabold cursor-pointer"
                  >
                    Clear Search
                  </button>
                  {crossPlaylistMatches.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveSearch(combinedQueryRaw);
                        setInPlaylistSearch('');
                        setActivePlaylist(null);
                      }}
                      className="px-5 py-2 rounded-full pill-solar-yellow text-slate-950 text-xs font-extrabold cursor-pointer shadow-md"
                    >
                      View {crossPlaylistMatches.length} Matches in Other Playlists →
                    </button>
                  )}
                </div>
              </>
            ) : (
              <>
                <h3 className="font-heading font-bold text-lg text-white">No Songs Added to {activePlaylist.name} Yet</h3>
                <p className="text-xs text-slate-400">Upload songs to this playlist anytime from Admin Studio → Release New Song.</p>
              </>
            )}
          </div>
        ) : (
          <div className="space-y-2.5">
            {playlistSongs.slice(0, visibleCount).map((song, idx) => {
              const isThisPlaying = currentTrack?.id === song.id && isPlaying;
              const isSelected = currentTrack?.id === song.id;
              const isDownloaded = downloadedTrackIds.includes(song.id);

              return (
                <div
                  key={song.id}
                  className={`p-2.5 sm:p-3.5 rounded-2xl flex items-center justify-between gap-2.5 sm:gap-4 transition-all cursor-pointer group border ${
                    isSelected
                      ? 'active-song-row border-rose-500/50 shadow-md'
                      : 'glass-panel glass-panel-hover border-amber-500/20'
                  }`}
                >
                  <div
                    onClick={() => playTrack(song, playlistSongs)}
                    className="flex items-center gap-2.5 sm:gap-4 flex-1 min-w-0"
                  >
                    <span className="text-xs font-mono font-bold text-slate-400 w-6 text-center shrink-0">
                      {idx + 1}
                    </span>
                    <div className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-amber-500/30 shadow-md">
                      <img
                        src={song.cover || getFallbackCover(activePlaylist.name)}
                        alt={song.title}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = getFallbackCover(activePlaylist.name);
                        }}
                        className="w-full h-full object-cover"
                      />
                      <div
                        className={`absolute inset-0 bg-black/45 flex items-center justify-center transition-opacity ${
                          isThisPlaying ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                        }`}
                      >
                        {isThisPlaying ? (
                          <Pause className="w-4 h-4 fill-white text-white" />
                        ) : (
                          <Play className="w-4 h-4 fill-white text-white ml-0.5" />
                        )}
                      </div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className={`font-bold text-sm truncate ${isSelected ? 'text-rose-600' : 'text-white group-hover:text-amber-400'}`}>
                        {song.title}
                      </h4>
                      <p className="text-slate-400 text-xs truncate mt-0.5 font-medium">{song.artist}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleLikedSong(song.id);
                      }}
                      className={`p-1.5 hover:scale-125 transition-transform cursor-pointer ${
                        song.liked ? 'text-rose-500' : 'text-slate-400 hover:text-rose-500'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${song.liked ? 'fill-rose-500 text-rose-500' : ''}`} />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!isDownloaded) downloadTrack(song);
                      }}
                      className={`p-1.5 rounded-full transition-all shrink-0 cursor-pointer ${
                        isDownloaded ? 'text-emerald-400' : 'text-slate-400 hover:text-amber-400'
                      }`}
                    >
                      {isDownloaded ? <Check className="w-4 h-4" /> : <Download className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              );
            })}

            {playlistSongs.length > visibleCount && (
              <div className="pt-4 flex justify-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + 60)}
                  className="px-6 py-2.5 rounded-full pill-solar-yellow text-slate-950 font-extrabold text-xs shadow-lg hover:scale-105 transition-transform cursor-pointer"
                >
                  Load More Songs ({playlistSongs.length - visibleCount} remaining)
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // ── 2. ALL 23 PLAYLISTS GRID + DEDICATED PLAYLIST & SONG SEARCH ──
  const queryRaw = (activeSearch || '').trim();
  const queryTokens = queryRaw ? queryRaw.toLowerCase().split(/\s+/).filter(Boolean) : [];

  const matchingSongsAcrossAll = queryTokens.length > 0
    ? songs.filter((s) =>
        matchesTokens(`${s.title || ''} ${s.artist || ''} ${s.category || ''} ${s.album || ''}`, queryTokens)
      )
    : [];

  const filteredPlaylists = queryTokens.length > 0
    ? playlists.filter((pl) => {
        if (matchesTokens(pl.name, queryTokens)) return true;
        return matchingSongsAcrossAll.some((s) => s.category === pl.name);
      })
    : playlists;

  return (
    <div className="p-4 sm:p-6 md:p-8 space-y-5 sm:space-y-6 max-w-7xl mx-auto pb-32 animate-fadeIn">
      {/* Header + Dedicated Playlists Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-500/20 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-tr from-amber-500 to-rose-600 text-white flex items-center justify-center shadow-lg shrink-0">
            <ListMusic className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-heading font-extrabold text-xl sm:text-2xl md:text-3xl text-white">
              Divine Playlists ({filteredPlaylists.length}{queryTokens.length > 0 ? ` of ${playlists.length}` : ''})
            </h1>
            <p className="text-xs text-slate-400 font-medium">
              {queryTokens.length > 0
                ? `Showing results for "${queryRaw}" (${filteredPlaylists.length} playlists, ${matchingSongsAcrossAll.length} songs)`
                : `Explore all ${playlists.length} sacred playlists & ${songs.length} devotional tracks`}
            </p>
          </div>
        </div>

        {/* In-Page Search Bar for Playlists & Songs */}
        <div className="relative w-full md:w-80 lg:w-96">
          <Search className="w-4 h-4 text-amber-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={activeSearch}
            onChange={(e) => setActiveSearch(e.target.value)}
            placeholder="Search playlists or songs (e.g. Muruga, Ganesh)..."
            aria-label="Search playlists or songs"
            className="w-full bg-white/10 hover:bg-white/15 focus:bg-white/15 text-white placeholder-slate-400 text-xs sm:text-sm font-semibold rounded-full pl-11 pr-9 py-2.5 border border-amber-500/35 outline-none focus:border-amber-400 transition-all shadow-sm"
          />
          {activeSearch && (
            <button
              type="button"
              onClick={() => setActiveSearch('')}
              title="Clear playlist search"
              aria-label="Clear playlist search"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-amber-500/20 hover:bg-amber-500/35 text-amber-400 flex items-center justify-center cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Empty Search State */}
      {filteredPlaylists.length === 0 && matchingSongsAcrossAll.length === 0 ? (
        <div className="glass-panel p-10 rounded-3xl border border-amber-500/20 text-center space-y-3">
          <ListMusic className="w-10 h-10 text-amber-400 mx-auto opacity-80" />
          <h3 className="font-heading font-bold text-lg text-white">
            No playlists or songs found for "{queryRaw}"
          </h3>
          <p className="text-xs text-slate-400">
            Try searching for Muruga, Ganesh, Mahalakshmi, Vishnu, Maia, Mantra, Hooponopono, or Meditation.
          </p>
          <button
            type="button"
            onClick={() => setActiveSearch('')}
            className="px-5 py-2 rounded-full pill-solar-yellow text-slate-950 text-xs font-extrabold cursor-pointer shadow-md"
          >
            Show All {playlists.length} Playlists
          </button>
        </div>
      ) : (
        <>
          {/* Matching Playlists Grid */}
          {filteredPlaylists.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-5">
              {filteredPlaylists.map((pl) => {
                const fallback = getFallbackCover(pl.name);
                const count = songs.filter((s) => s.category === pl.name).length;
                return (
                  <div
                    key={pl.id}
                    onClick={() => {
                      // When user clicks a matching playlist (e.g. "Muruga"), open it cleanly showing all its songs!
                      if (matchesTokens(pl.name, queryTokens)) {
                        setInPlaylistSearch('');
                        setActiveSearch('');
                      } else {
                        setInPlaylistSearch(queryRaw);
                      }
                      setActivePlaylist(pl);
                    }}
                    className="collection-tile-overlay relative aspect-square rounded-3xl overflow-hidden shadow-xl border border-amber-500/35 cursor-pointer group hover:scale-[1.03] transition-all"
                  >
                    <img
                      src={pl.cover || fallback}
                      alt={pl.name}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = fallback;
                      }}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent flex flex-col justify-end p-4">
                      <div className="flex items-end justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="text-white font-heading font-extrabold text-sm md:text-base truncate group-hover:text-amber-300 transition-colors">
                            {pl.name}
                          </h3>
                          <span className="text-[11px] text-amber-300 font-bold">
                            {count} {count === 1 ? 'Song' : 'Songs'}
                          </span>
                        </div>
                        <div className="w-9 h-9 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-lg shrink-0 group-hover:scale-110 transition-transform">
                          <Play className="w-4 h-4 fill-white ml-0.5" />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Direct Matching Songs List While Searching on Playlists Page */}
          {queryTokens.length > 0 && matchingSongsAcrossAll.length > 0 && (
            <div className="space-y-3 pt-4 border-t border-amber-500/20">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-heading font-extrabold text-lg sm:text-xl text-white">
                  Matching Songs ({matchingSongsAcrossAll.length})
                </h2>
                <button
                  type="button"
                  onClick={() => playTrack(matchingSongsAcrossAll[0], matchingSongsAcrossAll)}
                  className="px-4 py-1.5 rounded-full bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold flex items-center gap-1.5 shadow cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-white" />
                  <span>Play Matching ({matchingSongsAcrossAll.length})</span>
                </button>
              </div>

              <div className="space-y-2.5">
                {matchingSongsAcrossAll.slice(0, visibleCount).map((song, idx) => {
                  const isThisPlaying = currentTrack?.id === song.id && isPlaying;
                  const isSelected = currentTrack?.id === song.id;
                  const isDownloaded = downloadedTrackIds.includes(song.id);

                  return (
                    <div
                      key={song.id}
                      className={`p-2.5 sm:p-3.5 rounded-2xl flex items-center justify-between gap-2.5 sm:gap-4 transition-all cursor-pointer group border ${
                        isSelected
                          ? 'active-song-row border-rose-500/50 shadow-md'
                          : 'glass-panel glass-panel-hover border-amber-500/20'
                      }`}
                    >
                      <div
                        onClick={() => playTrack(song, matchingSongsAcrossAll)}
                        className="flex items-center gap-2.5 sm:gap-4 flex-1 min-w-0"
                      >
                        <span className="text-xs font-mono font-bold text-slate-400 w-6 text-center shrink-0">
                          {idx + 1}
                        </span>
                        <div className="relative w-11 h-11 sm:w-12 sm:h-12 rounded-xl overflow-hidden shrink-0 border border-amber-500/30 shadow-md">
                          <img
                            src={song.cover || getFallbackCover(song.category)}
                            alt={song.title}
                            loading="lazy"
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = getFallbackCover(song.category);
                            }}
                            className="w-full h-full object-cover"
                          />
                          <div
                            className={`absolute inset-0 bg-black/45 flex items-center justify-center transition-opacity ${
                              isThisPlaying ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                            }`}
                          >
                            {isThisPlaying ? (
                              <Pause className="w-4 h-4 fill-white text-white" />
                            ) : (
                              <Play className="w-4 h-4 fill-white text-white ml-0.5" />
                            )}
                          </div>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <h4 className={`font-bold text-sm truncate ${isSelected ? 'text-rose-600' : 'text-white group-hover:text-amber-400'}`}>
                              {song.title}
                            </h4>
                            <span className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30 text-[10px] font-bold shrink-0">
                              {song.category}
                            </span>
                          </div>
                          <p className="text-slate-400 text-xs truncate mt-0.5 font-medium">{song.artist}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleLikedSong(song.id);
                          }}
                          className={`p-1.5 hover:scale-125 transition-transform cursor-pointer ${
                            song.liked ? 'text-rose-500' : 'text-slate-400 hover:text-rose-500'
                          }`}
                        >
                          <Heart className={`w-4 h-4 ${song.liked ? 'fill-rose-500 text-rose-500' : ''}`} />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!isDownloaded) downloadTrack(song);
                          }}
                          className={`p-1.5 rounded-full transition-all shrink-0 cursor-pointer ${
                            isDownloaded ? 'text-emerald-400' : 'text-slate-400 hover:text-amber-400'
                          }`}
                        >
                          {isDownloaded ? <Check className="w-4 h-4" /> : <Download className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {matchingSongsAcrossAll.length > visibleCount && (
                <div className="pt-4 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + 60)}
                    className="px-6 py-2.5 rounded-full pill-solar-yellow text-slate-950 font-extrabold text-xs shadow-lg hover:scale-105 transition-transform cursor-pointer"
                  >
                    Load More Songs ({matchingSongsAcrossAll.length - visibleCount} remaining)
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default PlaylistsView;
