package com.music.backend.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public class ItunesSearchResponse {

    private int resultCount;
    private List<ItunesAlbumDto> results;

    public int getResultCount() {
        return resultCount;
    }

    public void setResultCount(int resultCount) {
        this.resultCount = resultCount;
    }

    public List<ItunesAlbumDto> getResults() {
        return results;
    }

    public void setResults(List<ItunesAlbumDto> results) {
        this.results = results;
    }
}