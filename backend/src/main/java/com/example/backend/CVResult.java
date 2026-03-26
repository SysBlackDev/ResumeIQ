package com.example.backend;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonPropertyDescription;
import com.fasterxml.jackson.annotation.JsonInclude.Include;

public class CVResult {
    public FilePropertiesResult filePropertiesResult = new FilePropertiesResult();
    public PresenceResult presenceResults = new PresenceResult();
    public AccessibilityResult accessibilityResult = new AccessibilityResult();

    @Override
    public String toString() {
        return "CVResult{" +
                "filePropertiesResult=" + filePropertiesResult +
                ", presenceResults=" + presenceResults +
                ", accessibilityResult=" + accessibilityResult +
                '}';
    }

    public static class FilePropertiesResult {
        public Boolean isNameFormattedRight = false;
        public Boolean isNumberOfPagesOk = false;

        @Override
        public String toString() {
            return "FilePropertiesResult{" +
                    "isNameFormattedRight=" + isNameFormattedRight +
                    ", isNumberOfPagesOk=" + isNumberOfPagesOk +
                    '}';
        }
    }

    public static class PresenceResult {
        @JsonPropertyDescription("Whether the name of the candidate is present and readable") @JsonInclude(Include.ALWAYS)
        public Boolean name = false;
        @JsonPropertyDescription("Whether the contacts of the candidate are present and readable") @JsonInclude(Include.ALWAYS)
        public Boolean contacts = false;
        @JsonPropertyDescription("Whether the education history of the candidate is present and readable") @JsonInclude(Include.ALWAYS)
        public Boolean education = false;
        @JsonPropertyDescription("Whether the certifications of the candidate are present and readable") @JsonInclude(Include.ALWAYS)
        public Boolean certifications = false;
        @JsonPropertyDescription("Whether the work experience history of the candidate is present and readable") @JsonInclude(Include.ALWAYS)
        public Boolean work = false;
        @JsonPropertyDescription("Whether the languages spoken by the candidate are present and readable") @JsonInclude(Include.ALWAYS)
        public Boolean language = false;
        @JsonPropertyDescription("Whether the skills owned by the candidate are present and readable in their own section") @JsonInclude(Include.ALWAYS)
        public Boolean skills = false;
        @JsonPropertyDescription("Whether the candidate document contains content to allow for data handling") @JsonInclude(Include.ALWAYS)
        public Boolean legalAllow = false;

        @Override
        public String toString() {
            return "PresenceResult{" +
                    "name=" + name +
                    ", contacts=" + contacts +
                    ", education=" + education +
                    ", certifications=" + certifications +
                    ", work=" + work +
                    ", language=" + language +
                    '}';
        }

        public Boolean getName() {
            return name;
        }
    }

    public static class AccessibilityResult {
        public Boolean isReadable = false;

        @Override
        public String toString() {
            return "AccessibilityResult{" +
                    "isReadable=" + isReadable +
                    '}';
        }
    }
}
