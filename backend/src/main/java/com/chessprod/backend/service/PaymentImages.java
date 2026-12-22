package com.chessprod.backend.service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.List;

import javax.imageio.ImageIO;
import javax.imageio.stream.MemoryCacheImageInputStream;

import org.springframework.web.multipart.MultipartFile;

final class PaymentImages {
    private PaymentImages() {}

    // Decode the actual file, limit dimensions before allocation and strip metadata.
    static byte[] singlePng(List<MultipartFile> files) {
        if (files.size() != 1 || files.get(0).isEmpty() || files.get(0).getSize() > 5 * 1024 * 1024) {
            throw new IllegalArgumentException("Choose one PNG or JPEG up to 5 MB.");
        }
        try (var input = new MemoryCacheImageInputStream(files.get(0).getInputStream())) {
            var readers = ImageIO.getImageReaders(input);
            if (!readers.hasNext()) throw new IOException();
            var reader = readers.next();
            try {
                String format = reader.getFormatName();
                if (!"png".equalsIgnoreCase(format) && !"jpeg".equalsIgnoreCase(format)) throw new IOException();
                reader.setInput(input);
                if ((long) reader.getWidth(0) * reader.getHeight(0) > 12000000) {
                    throw new IllegalArgumentException("Please use an image under 12 megapixels.");
                }
                var output = new ByteArrayOutputStream();
                ImageIO.write(reader.read(0), "png", output);
                return output.toByteArray();
            } finally {
                reader.dispose();
            }
        } catch (IOException e) {
            throw new IllegalArgumentException("Choose a readable PNG or JPEG.");
        }
    }
}
