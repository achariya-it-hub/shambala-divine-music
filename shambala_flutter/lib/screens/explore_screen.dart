import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:lucide_icons/lucide_icons.dart';
import 'package:google_fonts/google_fonts.dart';

import '../providers/music_provider.dart';

class ExploreScreen extends StatefulWidget {
  const ExploreScreen({super.key});

  @override
  State<ExploreScreen> createState() => _ExploreScreenState();
}

class _ExploreScreenState extends State<ExploreScreen> {
  final TextEditingController _searchController = TextEditingController();

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final provider = Provider.of<MusicProvider>(context);
    final isDark = provider.isDarkMode;

    final primaryColor = provider.themePrimary;
    final textColor = provider.themeText;
    final subtitleColor = provider.themeSubtitle;
    final cardBgColor = provider.themeSurfaceBg;

    if (_searchController.text != provider.searchQuery) {
      _searchController.value = TextEditingValue(
        text: provider.searchQuery,
        selection: TextSelection.collapsed(offset: provider.searchQuery.length),
      );
    }

    final filterPills = [
      'All',
      ...provider.playlists.map((pl) => pl.name),
    ];

    final q = provider.searchQuery.trim().toLowerCase();
    final tokens = q.isEmpty ? const <String>[] : q.split(RegExp(r'\s+'));

    bool matchesSong(dynamic s) {
      if (tokens.isEmpty) return true;
      final hay = '${s.title} ${s.artist} ${s.category} ${s.album}'.toLowerCase();
      return tokens.every((t) => hay.contains(t));
    }

    final matchingSongs = provider.songs.where((s) {
      if (!matchesSong(s)) return false;
      if (tokens.isNotEmpty) return true;
      return provider.selectedCategory == 'All' || s.category == provider.selectedCategory;
    }).toList();

    final exploreGrid = provider.playlists
        .where((pl) {
          if (tokens.isEmpty) return true;
          final plLower = pl.name.toLowerCase();
          if (tokens.every((t) => plLower.contains(t))) return true;
          return matchingSongs.any((s) => s.category == pl.name);
        })
        .map((pl) => {
              'title': pl.name,
              'count': '${pl.songCount} ${pl.songCount == 1 ? "Song" : "Songs"}',
              'cover': pl.coverUrl,
              'cat': pl.name,
            })
        .toList();

    return SingleChildScrollView(
      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Title Header
          Text(
            'Explore',
            style: GoogleFonts.lexendDeca(
              fontSize: 28,
              fontWeight: FontWeight.w800,
              color: textColor,
            ),
          ),
          const SizedBox(height: 16),

          // Search Bar
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
            decoration: BoxDecoration(
              color: cardBgColor,
              borderRadius: BorderRadius.circular(30),
              border: Border.all(
                color: primaryColor.withValues(alpha: 0.28),
                width: 1.2,
              ),
              boxShadow: [
                BoxShadow(
                  color: Colors.black.withOpacity(0.04),
                  blurRadius: 10,
                  offset: const Offset(0, 4),
                )
              ],
            ),
            child: Row(
              children: [
                Icon(LucideIcons.search, color: subtitleColor, size: 20),
                const SizedBox(width: 12),
                Expanded(
                  child: TextField(
                    controller: _searchController,
                    onChanged: provider.setSearch,
                    style: GoogleFonts.lexendDeca(color: textColor, fontSize: 13),
                    decoration: InputDecoration(
                      hintText: 'Search playlists, songs, mantras...',
                      hintStyle: GoogleFonts.lexendDeca(color: subtitleColor, fontSize: 13),
                      border: InputBorder.none,
                    ),
                  ),
                ),
                if (provider.searchQuery.isNotEmpty)
                  GestureDetector(
                    onTap: () {
                      _searchController.clear();
                      provider.setSearch('');
                    },
                    child: Icon(LucideIcons.x, color: subtitleColor, size: 18),
                  )
                else
                  Icon(LucideIcons.mic, color: subtitleColor, size: 20),
              ],
            ),
          ),
          const SizedBox(height: 20),

          // Category Pill Tags
          SizedBox(
            height: 40,
            child: ListView.separated(
              scrollDirection: Axis.horizontal,
              itemCount: filterPills.length,
              separatorBuilder: (_, __) => const SizedBox(width: 10),
              itemBuilder: (context, idx) {
                final tag = filterPills[idx];
                final isSelected = provider.selectedCategory == tag;
                return GestureDetector(
                  onTap: () => provider.setCategory(tag),
                  child: AnimatedContainer(
                    duration: const Duration(milliseconds: 200),
                    padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 8),
                    decoration: BoxDecoration(
                      gradient: isSelected
                          ? LinearGradient(
                              colors: [primaryColor, primaryColor.withValues(alpha: 0.85)],
                            )
                          : null,
                      color: isSelected ? null : cardBgColor,
                      borderRadius: BorderRadius.circular(20),
                      border: Border.all(
                        color: isSelected ? primaryColor : primaryColor.withValues(alpha: 0.25),
                      ),
                      boxShadow: [
                        BoxShadow(
                          color: isSelected ? primaryColor.withOpacity(0.4) : Colors.transparent,
                          blurRadius: 10,
                        )
                      ],
                    ),
                    child: Center(
                      child: Text(
                        tag,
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
              },
            ),
          ),
          const SizedBox(height: 24),

          // 2-Column Grid of 3D Artwork Tiles
          GridView.builder(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            itemCount: exploreGrid.length,
            gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
              crossAxisCount: 2,
              childAspectRatio: 1.1,
              crossAxisSpacing: 14,
              mainAxisSpacing: 14,
            ),
            itemBuilder: (context, idx) {
              final item = exploreGrid[idx];
              return GestureDetector(
                onTap: () {
                  final catName = item['cat'] as String;
                  provider.setCategory(catName);
                  final plSongs = provider.songs.where((s) => s.category == catName).toList();
                  if (plSongs.isNotEmpty) {
                    provider.playTrack(plSongs.first, plSongs);
                  }
                },
                child: Container(
                  decoration: BoxDecoration(
                    borderRadius: BorderRadius.circular(22),
                    boxShadow: [
                      BoxShadow(
                        color: Colors.black.withOpacity(0.12),
                        blurRadius: 12,
                        offset: const Offset(0, 6),
                      )
                    ],
                  ),
                  child: ClipRRect(
                    borderRadius: BorderRadius.circular(22),
                    child: Stack(
                      fit: StackFit.expand,
                      children: [
                        Image.network(
                          item['cover'] as String,
                          fit: BoxFit.cover,
                          errorBuilder: (_, __, ___) => Container(color: cardBgColor),
                        ),
                        Container(
                          decoration: BoxDecoration(
                            gradient: LinearGradient(
                              colors: [
                                Colors.black.withOpacity(0.85),
                                Colors.transparent,
                              ],
                              begin: Alignment.bottomCenter,
                              end: Alignment.topCenter,
                            ),
                          ),
                        ),
                        Padding(
                          padding: const EdgeInsets.all(14),
                          child: Column(
                            mainAxisAlignment: MainAxisAlignment.end,
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                item['title'] as String,
                                style: GoogleFonts.lexendDeca(
                                  fontSize: 13,
                                  fontWeight: FontWeight.w900,
                                  color: Colors.white,
                                ),
                              ),
                              const SizedBox(height: 2),
                              Text(
                                item['count'] as String,
                                style: GoogleFonts.lexendDeca(
                                  fontSize: 10,
                                  color: Colors.white70,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              );
            },
          ),

          if (provider.selectedCategory != 'All' || provider.searchQuery.trim().isNotEmpty) ...[
            const SizedBox(height: 28),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Expanded(
                  child: Text(
                    provider.selectedCategory == 'All'
                        ? 'Search Results (${matchingSongs.length})'
                        : '${provider.selectedCategory} Songs (${matchingSongs.length})',
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: GoogleFonts.lexendDeca(
                      fontSize: 18,
                      fontWeight: FontWeight.w800,
                      color: textColor,
                    ),
                  ),
                ),
                GestureDetector(
                  onTap: () => provider.setCategory('All'),
                  child: Text(
                    'Clear Filter',
                    style: GoogleFonts.lexendDeca(
                      fontSize: 12,
                      fontWeight: FontWeight.w700,
                      color: provider.themeSecondary,
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            ListView.separated(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              itemCount: matchingSongs.length > 120 ? 120 : matchingSongs.length,
              separatorBuilder: (_, __) => const SizedBox(height: 10),
              itemBuilder: (context, idx) {
                final song = matchingSongs[idx];
                final isCurrent = provider.currentTrack?.id == song.id;
                return GestureDetector(
                  onTap: () => provider.playTrack(song, matchingSongs),
                  child: Container(
                    padding: const EdgeInsets.all(10),
                    decoration: BoxDecoration(
                      color: cardBgColor,
                      borderRadius: BorderRadius.circular(18),
                      border: Border.all(
                        color: isCurrent ? provider.themeSecondary : primaryColor.withValues(alpha: 0.22),
                        width: isCurrent ? 1.8 : 1.0,
                      ),
                    ),
                    child: Row(
                      children: [
                        ClipRRect(
                          borderRadius: BorderRadius.circular(12),
                          child: Image.network(
                            song.coverUrl,
                            width: 46,
                            height: 46,
                            fit: BoxFit.cover,
                            errorBuilder: (_, __, ___) => Container(
                              width: 46,
                              height: 46,
                              color: cardBgColor,
                              child: const Center(child: Text('🕉️', style: TextStyle(fontSize: 18))),
                            ),
                          ),
                        ),
                        const SizedBox(width: 12),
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
                                  fontWeight: FontWeight.w700,
                                  color: isCurrent ? provider.themeSecondary : textColor,
                                ),
                              ),
                              Text(
                                song.artist,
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
                        Icon(
                          (isCurrent && provider.isPlaying) ? LucideIcons.pauseCircle : LucideIcons.playCircle,
                          color: provider.themeSecondary,
                          size: 24,
                        ),
                      ],
                    ),
                  ),
                );
              },
            ),
          ],
          const SizedBox(height: 100),
        ],
      ),
    );
  }
}
