package com.music.backend.service;

import com.music.backend.entity.LibraryItem;
import com.music.backend.repository.LibraryItemRepository;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class AnalyticsService {

    private final LibraryItemRepository repository;

    public AnalyticsService(LibraryItemRepository repository) {
        this.repository = repository;
    }

    public Map<String, Object> getAnalytics() {
        List<LibraryItem> items = repository.findAll();

        Map<String, Object> analytics = new LinkedHashMap<>();

        int totalAlbums = items.size();
        int totalTracks = items.stream().mapToInt(i -> i.getTrackCount() != null ? i.getTrackCount() : 0).sum();
        double avgRating = items.stream()
                .filter(i -> i.getUserRating() != null && i.getUserRating() > 0)
                .mapToInt(LibraryItem::getUserRating)
                .average()
                .orElse(0.0);

        // Top Genre
        Map<String, Long> genreCounts = items.stream()
                .filter(i -> i.getGenre() != null && !i.getGenre().isEmpty())
                .collect(Collectors.groupingBy(LibraryItem::getGenre, Collectors.counting()));

        String topGenre = genreCounts.entrySet().stream()
                .max(Map.Entry.comparingByValue())
                .map(Map.Entry::getKey)
                .orElse("N/A");

        analytics.put("totalAlbums", totalAlbums);
        analytics.put("totalTracks", totalTracks);
        analytics.put("avgRating", Math.round(avgRating * 100.0) / 100.0);
        analytics.put("topGenre", topGenre);

        // 1. Releases by Year (Line chart data)
        Map<String, Long> releasesByYear = items.stream()
                .filter(i -> i.getReleaseDate() != null)
                .collect(Collectors.groupingBy(
                        i -> String.valueOf(i.getReleaseDate().getYear()),
                        TreeMap::new,
                        Collectors.counting()
                ));
        analytics.put("releasesByYear", releasesByYear);

        // 2. Genre Distribution (Pie/Donut chart data)
        analytics.put("genreDistribution", genreCounts);

        // 3. Ratings Distribution (Bar chart data)
        Map<String, Long> ratingsDistribution = new LinkedHashMap<>();
        for (int r = 1; r <= 5; r++) {
            int ratingVal = r;
            long count = items.stream()
                    .filter(i -> i.getUserRating() != null && i.getUserRating() == ratingVal)
                    .count();
            ratingsDistribution.put(r + " Star", count);
        }
        analytics.put("ratingsDistribution", ratingsDistribution);

        // 4. Track Count Histogram (Bar chart data)
        Map<String, Long> trackCountHistogram = new LinkedHashMap<>();
        trackCountHistogram.put("1-5 Tracks", items.stream().filter(i -> i.getTrackCount() != null && i.getTrackCount() >= 1 && i.getTrackCount() <= 5).count());
        trackCountHistogram.put("6-10 Tracks", items.stream().filter(i -> i.getTrackCount() != null && i.getTrackCount() >= 6 && i.getTrackCount() <= 10).count());
        trackCountHistogram.put("11-15 Tracks", items.stream().filter(i -> i.getTrackCount() != null && i.getTrackCount() >= 11 && i.getTrackCount() <= 15).count());
        trackCountHistogram.put("16+ Tracks", items.stream().filter(i -> i.getTrackCount() != null && i.getTrackCount() >= 16).count());
        analytics.put("trackCountDistribution", trackCountHistogram);

        // 5. Top Artists (Horizontal Bar chart data)
        Map<String, Long> topArtists = items.stream()
                .filter(i -> i.getArtistName() != null && !i.getArtistName().isEmpty())
                .collect(Collectors.groupingBy(LibraryItem::getArtistName, Collectors.counting()))
                .entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .limit(10)
                .collect(Collectors.toMap(
                        Map.Entry::getKey,
                        Map.Entry::getValue,
                        (e1, e2) -> e1,
                        LinkedHashMap::new
                ));
        analytics.put("topArtists", topArtists);

        return analytics;
    }
}
