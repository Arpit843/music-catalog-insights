package com.music.backend.controller;

import com.music.backend.dto.ItunesSearchResponse;
import com.music.backend.service.ItunesService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/search")
public class SearchController {

    private final ItunesService itunesService;

    public SearchController(ItunesService itunesService) {
        this.itunesService = itunesService;
    }

    @GetMapping
    public ItunesSearchResponse searchAlbums(
            @RequestParam String query,
            @RequestParam(defaultValue = "album") String type) {

        return itunesService.searchAlbums(query, type);
    }
}