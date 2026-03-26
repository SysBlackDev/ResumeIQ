package com.example.backend;

import java.awt.image.BufferedImage;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.CompletionException;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class CVEvaluator {
    CVResult cvResult = new CVResult();

    public CVResult evaluate(String fileName, ArrayList<BufferedImage> cvImages) throws IOException {
        evaluateFileProperties(fileName, cvImages.size());
        evaluateContent(cvImages);
        return cvResult;
    }

    private void evaluateFileProperties(String fileName, Number pages) {
        if ((int) pages < 2) {
            cvResult.filePropertiesResult.isNumberOfPagesOk = true;
        }

        Pattern pattern = Pattern.compile("[A-Z][a-z]+_[A-Z][a-z]+_CV.pdf");
        Matcher matcher = pattern.matcher(fileName);
        if (matcher.matches()) {
            cvResult.filePropertiesResult.isNameFormattedRight = true;
        }
    }

    private void evaluateContent(ArrayList<BufferedImage> cvImages) throws IOException {
        OllamaLLMService llmService = new OllamaLLMService();
        
        List<CompletableFuture<Void>> futures = new ArrayList<>();
        
        for (BufferedImage img : cvImages) {
            CompletableFuture<Void> future = CompletableFuture.supplyAsync(() -> {
                try {
                    System.out.println("IMAGE PROCESSING");
                    CVResult.PresenceResult result = llmService.getContentPresenceResults(img);
                    return result;
                } catch (IOException e) {
                    throw new CompletionException(e);
                }
            }).thenAccept(result -> {
                if (result.name == true)
                    cvResult.presenceResults.name = true;
                if (result.certifications == true)
                    cvResult.presenceResults.certifications = true;
                if (result.education == true)
                    cvResult.presenceResults.education = true;
                if (result.work == true)
                    cvResult.presenceResults.work = true;
                if (result.language == true)
                    cvResult.presenceResults.language = true;
                if (result.contacts == true)
                    cvResult.presenceResults.contacts = true;
                if (result.skills == true)
                    cvResult.presenceResults.skills = true;
                if (result.legalAllow == true)
                    cvResult.presenceResults.legalAllow = true;
            });
            
            futures.add(future);
        }
        
        CompletableFuture.allOf(futures.toArray(new CompletableFuture[0])).join();
    }
}
