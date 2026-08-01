package com.music.backend.service;

import com.music.backend.entity.LibraryItem;
import com.music.backend.repository.LibraryItemRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class LibraryItemService {

    private final LibraryItemRepository repository;

    public LibraryItemService(LibraryItemRepository repository) {
        this.repository = repository;
    }


    public List<LibraryItem> getAllItems() {
        return repository.findAll();
    }


    public LibraryItem saveItem(LibraryItem item) {
        return repository.save(item);
    }


    public LibraryItem updateItem(Long id, LibraryItem updatedItem) {

        LibraryItem existingItem = repository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Library item not found with id: " + id)
                );


        existingItem.setTitle(updatedItem.getTitle());
        existingItem.setArtistName(updatedItem.getArtistName());
        existingItem.setGenre(updatedItem.getGenre());
        existingItem.setReleaseDate(updatedItem.getReleaseDate());
        existingItem.setTrackCount(updatedItem.getTrackCount());
        existingItem.setArtworkUrl(updatedItem.getArtworkUrl());
        existingItem.setUserRating(updatedItem.getUserRating());
        existingItem.setUserNotes(updatedItem.getUserNotes());


        return repository.save(existingItem);
    }


    public void deleteItem(Long id) {

        if (!repository.existsById(id)) {
            throw new RuntimeException("Library item not found with id: " + id);
        }

        repository.deleteById(id);
    }
}