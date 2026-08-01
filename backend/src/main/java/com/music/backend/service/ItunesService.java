package com.music.backend.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.music.backend.dto.ItunesSearchResponse;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class ItunesService {

    private final RestClient restClient;
    private final ObjectMapper objectMapper;

    public ItunesService(RestClient restClient) {
        this.restClient = restClient;
        this.objectMapper = new ObjectMapper();
    }

    public ItunesSearchResponse searchAlbums(String query, String type) {

        String url = "https://itunes.apple.com/search?term="
                + query
                + "&entity="
                + type;

        try {

            String json = restClient
                    .get()
                    .uri(url)
                    .retrieve()
                    .body(String.class);

            return objectMapper.readValue(json, ItunesSearchResponse.class);

        } catch (Exception e) {
            throw new RuntimeException("Failed to fetch data from iTunes API", e);
        }
    }
}