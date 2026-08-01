package com.music.backend.controller;

import com.music.backend.entity.LibraryItem;
import com.music.backend.service.LibraryItemService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/library")
public class LibraryItemController {

    private final LibraryItemService service;

    public LibraryItemController(LibraryItemService service) {
        this.service = service;
    }

    @GetMapping
    public List<LibraryItem> getLibrary(
            @RequestParam(required = false) String genre,
            @RequestParam(required = false) Integer rating,
            @RequestParam(required = false) String sortBy
    ) {
        List<LibraryItem> items = service.getAllItems();

        if (genre != null && !genre.isEmpty()) {
            items = items.stream()
                    .filter(i -> i.getGenre() != null && i.getGenre().equalsIgnoreCase(genre))
                    .collect(Collectors.toList());
        }

        if (rating != null && rating > 0) {
            items = items.stream()
                    .filter(i -> i.getUserRating() != null && i.getUserRating().equals(rating))
                    .collect(Collectors.toList());
        }

        if (sortBy != null && !sortBy.isEmpty()) {
            switch (sortBy.toLowerCase()) {
                case "title":
                    items.sort(Comparator.comparing(LibraryItem::getTitle, Comparator.nullsLast(String::compareToIgnoreCase)));
                    break;
                case "artist":
                    items.sort(Comparator.comparing(LibraryItem::getArtistName, Comparator.nullsLast(String::compareToIgnoreCase)));
                    break;
                case "rating":
                    items.sort(Comparator.comparing(LibraryItem::getUserRating, Comparator.nullsLast(Comparator.reverseOrder())));
                    break;
                case "date":
                    items.sort(Comparator.comparing(LibraryItem::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder())));
                    break;
            }
        }

        return items;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public LibraryItem saveLibraryItem(@RequestBody LibraryItem item) {
        return service.saveItem(item);
    }

    @PutMapping("/{id}")
    public LibraryItem updateLibraryItem(
            @PathVariable Long id,
            @RequestBody LibraryItem item
    ) {
        return service.updateItem(id, item);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteLibraryItem(
            @PathVariable Long id
    ) {
        service.deleteItem(id);
    }
}