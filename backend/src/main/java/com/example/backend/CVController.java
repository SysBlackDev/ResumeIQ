package com.example.backend;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.rendering.ImageType;
import org.apache.pdfbox.rendering.PDFRenderer;
import org.apache.pdfbox.tools.imageio.ImageIOUtil;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;

@RestController
public class CVController {
    @PostMapping("/evaluate-cv")
    public CVResult index(@RequestParam("file") MultipartFile cv) {
        try {
            ArrayList<BufferedImage> cvImages = new ArrayList<>();
            PDDocument document = Loader.loadPDF(convertMultipartFileToFileInMemory(cv));
            PDFRenderer pdfRenderer = new PDFRenderer(document);
            for (int page = 0; page < document.getNumberOfPages(); ++page) {
                BufferedImage bim;
                bim = pdfRenderer.renderImageWithDPI(
                        page, 50, ImageType.RGB);
                ImageIOUtil.writeImage(
                        bim, String.format("src/output/pdf-%d.jpg", page + 1), 300);
                cvImages.add(bim);
            }
            document.close();

            CVResult cvResult = new CVEvaluator().evaluate(cv.getOriginalFilename(), cvImages);
            return cvResult;
        } catch (IOException exception) {
            throw new Error("MHHHHHH");
        }
    }

    private static File convertMultipartFileToFileInMemory(MultipartFile multipartFile) throws IOException {
        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        try (InputStream inputStream = multipartFile.getInputStream()) {
            byte[] buffer = new byte[4096];
            int bytesRead;
            while ((bytesRead = inputStream.read(buffer)) != -1) {
                outputStream.write(buffer, 0, bytesRead);
            }
        }

        byte[] bytes = outputStream.toByteArray();

        File tempFile = File.createTempFile("temp", null);
        java.io.FileOutputStream fileOutputStream = new java.io.FileOutputStream(tempFile);
        fileOutputStream.write(bytes);
        fileOutputStream.close();

        return tempFile;
    }
}
