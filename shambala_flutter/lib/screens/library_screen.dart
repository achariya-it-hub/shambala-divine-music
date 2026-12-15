import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:lucide_icons/lucide_icons.dart';
import 'package:google_fonts/google_fonts.dart';

import '../providers/music_provider.dart';
import '../models/song.dart';

class LibraryScreen extends StatefulWidget {
  final String initialTab;
  const LibraryScreen({super.key, this.initialTab = 'Songs'});

  @override
  State<LibraryScreen> createState() => _LibraryScreenState();
}

class _LibraryScreenState extends State<LibraryScreen> {
  late String _selectedTab;
  String _selectedPlaylistFilter = 'All';
  String _librarySearch = '';
  final TextEditingController _librarySearchCtrl = TextEditingController();
  int _visibleLimit = 50;

  @override
  void initState() {
    super.initState();
    _selectedTab = widget.initialTab;
  }

  @override
  void dispose() {
    _librarySearchCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final provider = Provider.of<MusicProvider>(context);
    final isDark = provider.isDarkMode;

    final primaryColor = provider.themePrimary;
    final crimsonColor = provider.themeSecondary;
    final textColor = provider.themeText;
    final subtitleColor = provider.themeSubtitle;
    final cardBgColor = provider.themeSurfaceBg;

    final tabs = ['Songs', 'Playlists', 'Favorites', 'History'];
    final canPop = Navigator.canPop(context);

    // Filter displayed songs & playlists based on selected tab, playlist filter, and search query
    final q = _librarySearch.trim().toLowerCase();
    final qTokens = q.isEmpty ? const <String>[] : q.split(RegExp(r'\s+'));
    bool songMatches(Song s) {
      if (qTokens.isEmpty) return true;
      final hay = '${s.title} ${s.artist} ${s.category} ${s.album}'.toLowerCase();
      return qTokens.every((t) => hay.contains(t));
    }

    List<Song> displayedSongs = provider.songs;
    if (_selectedTab == 'Favorites') {
      displayedSongs = provider.songs.where((s) => s.isLiked && songMatches(s)).toList();
    } else if (_selectedTab == 'History') {
      displayedSongs = provider.songs.take(25).where(songMatches).toList();
    } else if (_selectedPlaylistFilter != 'All' && qTokens.isEmpty) {
      displayedSongs = provider.songs.where((s) => s.category == _selectedPlaylistFilter).toList();
    } else {
      displayedSongs = provider.songs
          .where((s) => (_selectedPlaylistFilter == 'All' || s.category == _selectedPlaylistFilter) && songMatches(s))
          .toList();
    }

    final filteredPlaylists = qTokens.isEmpty
        ? provider.playlists
        : provider.playlists.where((pl) {
            final nameLower = pl.name.toLowerCase();
            if (qTokens.every((t) => nameLower.contains(t))) return true;
            return provider.songs.any((s) => s.category == pl.name && songMatches(s));
          }).toList();

    Widget content = SingleChildScrollView(
      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Header Row
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Expanded(
                child: Text(
                  _selectedTab == 'Favorites'
                      ? 'My Favorites'
                      : (_selectedTab == 'Playlists'
                          ? 'Divine Playlists (${provider.playlists.length})'
                          : (_selectedTab == 'History'
                              ? 'Listening History'
                              : (_selectedPlaylistFilter == 'All' ? 'My Library' : _selectedPlaylistFilter))),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: GoogleFonts.lexendDeca(
                    fontSize: 22,
                    fontWeight: FontWeight.w800,
                    color: textColor,
                  ),
                ),
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                decoration: BoxDecoration(
                  color: primaryColor.withValues(alpha: 0.15),
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(color: primaryColor.withValues(alpha: 0.3)),
                ),
                child: Text(
                  '${displayedSongs.length} Tracks',
                  style: GoogleFonts.lexendDeca(
                    fontSize: 12,
                    fontWeight: FontWeight.w700,
                    color: isDark ? primaryColor : const Color(0xFFD97706),
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),

          // Tabs: Songs, Playlists, Favorites, History
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: Row(
              children: tabs.map((tab) {
                final isSelected = _selectedTab == tab;
                return Padding(
                  padding: const EdgeInsets.only(right: 10),
                  child: GestureDetector(
                    onTap: () => setState(() {
                      _selectedTab = tab;
                      if (tab != 'Songs') _selectedPlaylistFilter = 'All';
                      _visibleLimit = 50;
                    }),
                    child: AnimatedContainer(
                      duration: const Duration(milliseconds: 200),
                      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 10),
                      decoration: BoxDecoration(
                        gradient: isSelected
                            ? LinearGradient(
                                colors: [primaryColor, primaryColor.withValues(alpha: 0.85)],
                              )
                            : null,
                        color: isSelected ? null : cardBgColor,
                        borderRadius: BorderRadius.circular(24),
                        border: Border.all(
                          color: isSelected ? primaryColor : primaryColor.withValues(alpha: 0.25),
                          width: 1.2,
                        ),
                        boxShadow: [
                          BoxShadow(
                            color: isSelected ? primaryColor.withValues(alpha: 0.4) : Colors.black.withValues(alpha: 0.04),
                            blurRadius: isSelected ? 12 : 6,
                            offset: const Offset(0, 4),
                          )
                        ],
                      ),
                      child: Text(
                        tab,
                        style: GoogleFonts.lexendDeca(
                          fontSize: 12,
                          fontWeight: FontWeight.w800,
                          color: isSelected
                              ? (provider.currentThemeId == 'lotus' ? Colors.white : const Color(0xFF1E1B4B))
                              : subtitleColor,
                        ),
                      ),
                    ),
                  ),
                );
              }).toList(),
            ),
          ),
          const SizedBox(height: 16),

          // Dedicated Search Bar inside Library & Playlists
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 2),
            decoration: BoxDecoration(
              color: cardBgColor,
              borderRadius: BorderRadius.circular(26),
              border: Border.all(color: primaryColor.withValues(alpha: 0.3)),
            ),
            child: Row(
              children: [
                Icon(LucideIcons.search, color: subtitleColor, size: 18),
                const SizedBox(width: 10),
                Expanded(
                  child: TextField(
                    controller: _librarySearchCtrl,
                    onChanged: (val) => setState(() {
                      _librarySearch = val;
                      _visibleLimit = 50;
                    }),
                    style: GoogleFonts.lexendDeca(color: textColor, fontSize: 13),
                    decoration: InputDecoration(
                      hintText: _selectedTab == 'Playlists'
                          ? 'Search playlists (e.g. Muruga, Ganesh)...'
                          : 'Search songs in ${_selectedPlaylistFilter == "All" ? _selectedTab : _selectedPlaylistFilter}...',
                      hintStyle: GoogleFonts.lexendDeca(color: subtitleColor, fontSize: 12),
                      border: InputBorder.none,
                    ),
                  ),
                ),
                if (_librarySearch.isNotEmpty)
                  GestureDetector(
                    onTap: () => setState(() {
                      _librarySearchCtrl.clear();
                      _librarySearch = '';
                    }),
                    child: Icon(LucideIcons.x, color: subtitleColor, size: 18),
                  ),
              ],
            ),
          ),
          const SizedBox(height: 20),

          // Render All Imported Playlists Grid if Playlists tab is selected
          if (_selectedTab == 'Playlists') ...[
            GridView.builder(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              itemCount: filteredPlaylists.length,
              gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                crossAxisCount: 2,
                childAspectRatio: 0.85,
                crossAxisSpacing: 14,
                mainAxisSpacing: 14,
              ),
              itemBuilder: (context, idx) {
                final pl = filteredPlaylists[idx];
                final palette = [
                  const Color(0xFFF59E0B),
                  const Color(0xFFE11D48),
                  const Color(0xFF9333EA),
                  const Color(0xFF2563EB),
                  const Color(0xFF10B981),
                ];
                return _buildPlaylistCard(
                  title: pl.name,
                  subtitle: '${pl.songCount} ${pl.songCount == 1 ? "Song" : "Songs"}',
                  coverUrl: pl.coverUrl,
                  color: palette[idx % palette.length],
                  textColor: textColor,
                  subtitleColor: subtitleColor,
                  onTap: () {
                    final plSongs = provider.songs.where((s) => s.category == pl.name).toList();
                    setState(() {
                      _selectedPlaylistFilter = pl.name;
                      _selectedTab = 'Songs';
                      _visibleLimit = 50;
                    });
                    if (plSongs.isNotEmpty) {
                      provider.playTrack(plSongs.first, plSongs);
                    }
                  },
                );
              },
            ),
          ] else if (displayedSongs.isEmpty) ...[
            Container(
              padding: const EdgeInsets.all(32),
              alignment: Alignment.center,
              decoration: BoxDecoration(
                color: cardBgColor,
                borderRadius: BorderRadius.circular(22),
                border: Border.all(color: primaryColor.withValues(alpha: 0.25)),
              ),
              child: Column(
                children: [
                  Icon(LucideIcons.heartOff, size: 48, color: subtitleColor),
                  const SizedBox(height: 12),
                  Text(
                    'No Songs Found',
                    style: GoogleFonts.lexendDeca(fontSize: 16, fontWeight: FontWeight.bold, color: textColor),
                  ),
                  const SizedBox(height: 6),
                  Text(
                    _selectedTab == 'Favorites'
                        ? 'Tap the heart icon on any song to add it to your Favorites!'
                        : 'Explore tracks to build your listening history.',
                    textAlign: TextAlign.center,
                    style: GoogleFonts.lexendDeca(fontSize: 12, color: subtitleColor),
                  ),
                ],
              ),
            ),
          ] else ...[
            if (_selectedPlaylistFilter != 'All' && _selectedTab == 'Songs')
              Padding(
                padding: const EdgeInsets.only(bottom: 12),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      'Showing $_selectedPlaylistFilter Playlist',
                      style: GoogleFonts.lexendDeca(fontSize: 12, fontWeight: FontWeight.w700, color: subtitleColor),
                    ),
                    GestureDetector(
                      onTap: () => setState(() {
                        _selectedPlaylistFilter = 'All';
                        _visibleLimit = 50;
                      }),
                      child: Text(
                        'Show All Songs',
                        style: GoogleFonts.lexendDeca(fontSize: 12, fontWeight: FontWeight.w800, color: crimsonColor),
                      ),
                    ),
                  ],
                ),
              ),
            // Track List Items (Paginated for 60fps performance)
            ListView.separated(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              itemCount: displayedSongs.length > _visibleLimit ? _visibleLimit : displayedSongs.length,
              separatorBuilder: (_, __) => const SizedBox(height: 10),
              itemBuilder: (context, idx) {
                final song = displayedSongs[idx];
                final isCurrent = provider.currentTrack?.id == song.id;
                return GestureDetector(
                  onTap: () => provider.playTrack(song, displayedSongs),
                  child: Container(
                    padding: const EdgeInsets.all(10),
                    decoration: BoxDecoration(
                      color: isCurrent
                          ? crimsonColor.withValues(alpha: isDark ? 0.18 : 0.10)
                          : cardBgColor,
                      borderRadius: BorderRadius.circular(18),
                      border: Border(
                        left: BorderSide(
                          color: isCurrent ? crimsonColor : Colors.transparent,
                          width: isCurrent ? 4.0 : 0.0,
                        ),
                        top: BorderSide(color: primaryColor.withValues(alpha: 0.22), width: 1.0),
                        right: BorderSide(color: primaryColor.withValues(alpha: 0.22), width: 1.0),
                        bottom: BorderSide(color: primaryColor.withValues(alpha: 0.22), width: 1.0),
                      ),
                      boxShadow: [
                        BoxShadow(
                          color: Colors.black.withValues(alpha: 0.04),
                          blurRadius: 10,
                          offset: const Offset(0, 4),
                        )
                      ],
                    ),
                    child: Row(
                      children: [
                        ClipRRect(
                          borderRadius: BorderRadius.circular(12),
                          child: Image.network(
                            song.coverUrl,
                            width: 52,
                            height: 52,
                            fit: BoxFit.cover,
                            errorBuilder: (context, error, stackTrace) => Container(
                              width: 52,
                              height: 52,
                              color: isDark ? const Color(0xFF4A0A20) : const Color(0xFFFFF0DF),
                              child: const Center(child: Text('🕉️', style: TextStyle(fontSize: 22))),
                            ),
                          ),
                        ),
                        const SizedBox(width: 14),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                song.title,
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: GoogleFonts.lexendDeca(
                                  fontSize: 13,
                                  fontWeight: FontWeight.bold,
                                  color: isCurrent ? crimsonColor : textColor,
                                ),
                              ),
                              const SizedBox(height: 2),
                              Text(
                                '${song.category} • ${song.duration}',
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: GoogleFonts.lexendDeca(
                                  fontSize: 11,
                                  color: subtitleColor,
                                ),
                              ),
                            ],
                          ),
                        ),
                        IconButton(
                          icon: Icon(
                            song.isLiked ? LucideIcons.heart : LucideIcons.heart,
                            color: song.isLiked ? crimsonColor : subtitleColor,
                            size: 20,
                          ),
                          onPressed: () => provider.toggleLikedSong(song),
                        ),
                        IconButton(
                          icon: Icon(
                            LucideIcons.moreVertical,
                            color: subtitleColor,
                            size: 18,
                          ),
                          onPressed: () {},
                        ),
                      ],
                    ),
                  ),
                );
              },
            ),
            if (displayedSongs.length > _visibleLimit)
              Padding(
                padding: const EdgeInsets.only(top: 16),
                child: Center(
                  child: ElevatedButton(
                    style: ElevatedButton.styleFrom(
                      backgroundColor: primaryColor,
                      foregroundColor: const Color(0xFF1E1B4B),
                      padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 12),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
                    ),
                    onPressed: () => setState(() => _visibleLimit += 60),
                    child: Text(
                      'Load More Songs (${displayedSongs.length - _visibleLimit} remaining)',
                      style: GoogleFonts.lexendDeca(fontSize: 12, fontWeight: FontWeight.w800),
                    ),
                  ),
                ),
              ),
          ],
          const SizedBox(height: 100),
        ],
      ),
    );

    if (canPop) {
      return Scaffold(
        backgroundColor: Theme.of(context).scaffoldBackgroundColor,
        appBar: AppBar(
          backgroundColor: Colors.transparent,
          elevation: 0,
          leading: IconButton(
            icon: Icon(LucideIcons.arrowLeft, color: textColor),
            onPressed: () => Navigator.of(context).pop(),
          ),
          title: Text(
            'Library & Collections',
            style: GoogleFonts.lexendDeca(
              fontSize: 18,
              fontWeight: FontWeight.w800,
              color: textColor,
            ),
          ),
        ),
        body: content,
      );
    }

    return content;
  }

  Widget _buildPlaylistCard({
    required String title,
    required String subtitle,
    required String coverUrl,
    required Color color,
    required Color textColor,
    required Color subtitleColor,
    required VoidCallback onTap,
  }) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(
          color: color.withValues(alpha: 0.12),
          borderRadius: BorderRadius.circular(20),
          border: Border.all(color: color.withValues(alpha: 0.3), width: 1.2),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Expanded(
              child: ClipRRect(
                borderRadius: BorderRadius.circular(14),
                child: Image.network(
                  coverUrl,
                  width: double.infinity,
                  fit: BoxFit.cover,
                  errorBuilder: (_, __, ___) => Container(
                    color: color.withValues(alpha: 0.3),
                    child: const Center(child: Text('🕉️', style: TextStyle(fontSize: 32))),
                  ),
                ),
              ),
            ),
            const SizedBox(height: 10),
            Text(
              title,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: GoogleFonts.lexendDeca(
                fontSize: 13,
                fontWeight: FontWeight.bold,
                color: textColor,
              ),
            ),
            Text(
              subtitle,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: GoogleFonts.lexendDeca(
                fontSize: 10,
                color: subtitleColor,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
