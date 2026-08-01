package com.music.backend.controller;

import com.music.backend.service.AiService;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/ai")
public class AiController {

    private final AiService aiService;

    public AiController(AiService aiService) {
        this.aiService = aiService;
    }

    @GetMapping("/insights")
    public Map<String, Object> getTasteProfileInsights() {
        return aiService.getTasteProfileInsights();
    }

    @PostMapping("/query")
    public Map<String, Object> executeNaturalLanguageQuery(@RequestBody Map<String, String> payload) {
        String queryText = payload.getOrDefault("query", "");
        return aiService.executeNaturalLanguageQuery(queryText);
    }
}
