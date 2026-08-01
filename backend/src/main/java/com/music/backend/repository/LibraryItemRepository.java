package com.music.backend.repository;

import com.music.backend.entity.LibraryItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface LibraryItemRepository extends JpaRepository<LibraryItem, Long> {

    Optional<LibraryItem> findByAppleCatalogId(Long appleCatalogId);

}