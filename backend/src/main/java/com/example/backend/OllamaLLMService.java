package com.example.backend;

import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.Base64;
import java.util.List;

import javax.imageio.ImageIO;

import org.springframework.stereotype.Service;

import com.openai.client.OpenAIClient;
import com.openai.client.okhttp.OpenAIOkHttpClient;
import com.openai.models.chat.completions.ChatCompletionContentPart;
import com.openai.models.chat.completions.ChatCompletionContentPartImage;
import com.openai.models.chat.completions.ChatCompletionContentPartText;
import com.openai.models.chat.completions.ChatCompletionCreateParams;
import com.openai.models.chat.completions.StructuredChatCompletionCreateParams;

@Service
public class OllamaLLMService {
    private OpenAIClient llmApi;

    public OllamaLLMService() {
        this.llmApi = OpenAIOkHttpClient.builder().baseUrl("http://localhost:11434/v1/").apiKey("My API Key").build();
    }

    public CVResult.PresenceResult getContentPresenceResults(BufferedImage bim) throws IOException {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        ImageIO.write(bim, "jpg", baos);
        byte[] imageBytes = baos.toByteArray();
        String base64Image = Base64.getEncoder().encodeToString(imageBytes);
        String imageUrl = "data:image/jpeg;base64," + base64Image;

        ChatCompletionContentPart ImageContentPart = ChatCompletionContentPart.ofImageUrl(ChatCompletionContentPartImage
                .builder().imageUrl(ChatCompletionContentPartImage.ImageUrl.builder().url(imageUrl).build()).build());
        ChatCompletionContentPart ExtractTextPromptContentPart = ChatCompletionContentPart
                .ofText(ChatCompletionContentPartText.builder().text("\nFree OCR.").build());

        ChatCompletionCreateParams extractTextParams = ChatCompletionCreateParams.builder()
                .addUserMessageOfArrayOfContentParts(List.of(ImageContentPart, ExtractTextPromptContentPart))
                .model("deepseek-ocr:latest")
                .build();

        String extractedContentText = llmApi.chat().completions().create(extractTextParams).choices().getFirst()
                .message()
                .content().get().toString();

        StructuredChatCompletionCreateParams<CVResult.PresenceResult> checkPresenceOfContentParams = ChatCompletionCreateParams
                .builder()
                .addUserMessage("""
                        YOU HAVE TO CHECK IF THE FOLLOWING INFORMATION IS PRESENT IN THE TEXT
                        - CANDIDATE NAME
                        - CANDIDATE CONTACTS
                        - CANDIDATE EDUCATION HISTORY
                        - CANDIDATE WORK EXPERIENCE
                        - CANDIDATE CERTIFICATIONS [THINGS LIKE WORK SAFETY CERITIFCATES]
                        - CANDIDATE LANGUAGE KNOWLEDGE
                        - CANDIDATE SKILLS [THIS MUST BE A COMPLETE SECTION DEDICATED TO CANDIDATE SKILLS]
                        - LEGGAL ALLOWANCE SECTION [CHECK IF THERE IS TEXT THAT SAYS THAT YOU ARE ALLOWED TO MANAGE PERSONAL DATA]

                        IF THE INFORMATION IS PRESENT MARK IT WITH TRUE, OTHERWISE MARK IT WITH FALSE
                        """)
                .addUserMessage(extractedContentText)
                .responseFormat(CVResult.PresenceResult.class)
                .model("gemma3:4b")
                .build();

        CVResult.PresenceResult result = llmApi.chat().completions().create(checkPresenceOfContentParams).choices().getFirst().message().content().get();
        return result;
    }
}
