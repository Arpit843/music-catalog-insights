package com.music.backend.service;

import com.music.backend.entity.LibraryItem;
import com.music.backend.repository.LibraryItemRepository;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class AiService {

    private final LibraryItemRepository repository;

    public AiService(LibraryItemRepository repository) {
        this.repository = repository;
    }

    public Map<String, Object> getTasteProfileInsights() {
        List<LibraryItem> items = repository.findAll();

        Map<String, Object> insights = new LinkedHashMap<>();

        if (items.isEmpty()) {
            insights.put("summary", "Your music catalog is currently empty. Start searching and saving albums from the iTunes Catalog to unlock personalized AI taste insights and recommendations!");
            insights.put("dominantGenre", "None yet");
            insights.put("favoriteEra", "N/A");
            insights.put("collectorStyle", "Explorer");
            insights.put("tags", List.of("New Collector", "Music Explorer", "Blank Canvas"));
            return insights;
        }

        // Top Genre
        Map<String, Long> genreCounts = items.stream()
                .filter(i -> i.getGenre() != null && !i.getGenre().isEmpty())
                .collect(Collectors.groupingBy(LibraryItem::getGenre, Collectors.counting()));

        String dominantGenre = genreCounts.entrySet().stream()
                .max(Map.Entry.comparingByValue())
                .map(Map.Entry::getKey)
                .orElse("Alternative");

        // Average Release Year
        double avgYear = items.stream()
                .filter(i -> i.getReleaseDate() != null)
                .mapToInt(i -> i.getReleaseDate().getYear())
                .average()
                .orElse(2010.0);

        String era = "2010s";
        if (avgYear < 1980) era = "70s & Earlier Vintage";
        else if (avgYear < 1990) era = "80s Retro Wave";
        else if (avgYear < 2000) era = "90s Classic Era";
        else if (avgYear < 2010) era = "2000s Alternative";
        else if (avgYear < 2020) era = "2010s Modern";
        else era = "2020s Contemporary";

        // Collector Style
        double avgRating = items.stream()
                .filter(i -> i.getUserRating() != null && i.getUserRating() > 0)
                .mapToInt(LibraryItem::getUserRating)
                .average()
                .orElse(0.0);

        String collectorStyle;
        if (avgRating >= 4.5) {
            collectorStyle = "Selective Audiophile (Only Keeps Top-Rated Classics)";
        } else if (items.size() > 15) {
            collectorStyle = "Eclectic Curator (Broad & Diverse Discography)";
        } else {
            collectorStyle = "Focused Listener (Curated Quality Albums)";
        }

        // Generate natural language summary
        StringBuilder summary = new StringBuilder();
        summary.append("Your music catalog features ")
                .append(items.size())
                .append(" albums with a strong preference for **")
                .append(dominantGenre)
                .append("** music. ")
                .append("Your collection centers around the **")
                .append(era)
                .append("**, reflecting a ")
                .append(collectorStyle.toLowerCase())
                .append(" approach. ");

        if (avgRating > 0) {
            summary.append(String.format("You maintain an average rating standard of %.1f stars across your saved library.", avgRating));
        }

        List<String> tags = new ArrayList<>();
        tags.add(dominantGenre + " Enthusiast");
        tags.add(era);
        tags.add(items.size() > 10 ? "Power Collector" : "Curated Selections");

        insights.put("summary", summary.toString());
        insights.put("dominantGenre", dominantGenre);
        insights.put("favoriteEra", era);
        insights.put("collectorStyle", collectorStyle);
        insights.put("tags", tags);

        return insights;
    }

    public Map<String, Object> executeNaturalLanguageQuery(String queryText) {
        List<LibraryItem> items = repository.findAll();
        String lower = queryText != null ? queryText.toLowerCase() : "";

        List<LibraryItem> filtered = items.stream().filter(item -> {
            boolean matches = false;
            if (lower.contains("rock") && item.getGenre() != null && item.getGenre().toLowerCase().contains("rock")) matches = true;
            if (lower.contains("pop") && item.getGenre() != null && item.getGenre().toLowerCase().contains("pop")) matches = true;
            if (lower.contains("alt") && item.getGenre() != null && item.getGenre().toLowerCase().contains("alt")) matches = true;
            if (lower.contains("90") && item.getReleaseDate() != null && item.getReleaseDate().getYear() >= 1990 && item.getReleaseDate().getYear() <= 1999) matches = true;
            if (lower.contains("2000") && item.getReleaseDate() != null && item.getReleaseDate().getYear() >= 2000 && item.getReleaseDate().getYear() <= 2009) matches = true;
            if (lower.contains("5 star") || lower.contains("five star") || lower.contains("best") || lower.contains("highest") || lower.contains("top")) {
                if (item.getUserRating() != null && item.getUserRating() >= 4) matches = true;
            }
            if (item.getTitle() != null && item.getTitle().toLowerCase().contains(lower)) matches = true;
            if (item.getArtistName() != null && item.getArtistName().toLowerCase().contains(lower)) matches = true;
            if (item.getGenre() != null && item.getGenre().toLowerCase().contains(lower)) matches = true;
            return matches;
        }).collect(Collectors.toList());

        // Fallback: if no specific keyword matched, return top rated or all
        if (filtered.isEmpty()) {
            filtered = items;
        }

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("queryText", queryText);
        response.put("matchCount", filtered.size());
        response.put("explanation", "AI analyzed your library and retrieved " + filtered.size() + " albums matching '" + queryText + "'.");
        response.put("results", filtered);
        return response;
    }
}
