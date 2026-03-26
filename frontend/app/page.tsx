"use client";
import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
import {
  X,
  Upload,
  CheckCircle,
  Info,
  FileText,
  Question,
} from "@phosphor-icons/react";
import { LoadingScreen } from "@/components/loading-screen";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/components/ui/card";
import { cvTips } from "@/lib/cv-tips";

export default function Home() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<
    "idle" | "success" | "error"
  >("idle");
  const [jobTitle, setJobTitle] = useState("");
  const [jobDescription, setJobDescription] = useState("");

  const hasFile = !!file;
  const hasJobTitle = jobTitle.trim().length > 0;
  const hasJobDescription = jobDescription.trim().length > 0;
  const completionPercentage = Math.round(
    (hasFile ? 40 : 0) + (hasJobTitle ? 30 : 0) + (hasJobDescription ? 30 : 0)
  );

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
      setUploadStatus("idle");
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
    },
    maxFiles: 1,
  });

  const removeFile = () => {
    setFile(null);
    setUploadStatus("idle");
  };

  const uploadFile = async () => {
    if (!file) return;

    setIsUploading(true);
    setUploadStatus("idle");

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("jobTitle", jobTitle);
      formData.append("jobDescription", jobDescription);

      const response = await fetch("http://localhost:8080/evaluate-cv", {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        const result = await response.json();
        sessionStorage.setItem("evaluationResult", JSON.stringify(result));
        router.push("/results");
      } else {
        setUploadStatus("error");
      }
    } catch (error) {
      console.error("Upload failed:", error);
      setUploadStatus("error");
    } finally {
      setIsUploading(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const exampleJobDescriptions = [
    {
      title: "Software Engineer",
      description:
        "Develop, test, and maintain software applications. Collaborate with cross-functional teams to define, design, and ship new features. Write clean, maintainable, and efficient code. Troubleshoot and debug applications to optimize performance.",
    },
    {
      title: "Senior Software Engineer",
      description:
        "Lead software development projects from conception to deployment. Mentor junior engineers and provide technical guidance. Design scalable and robust systems. Review code, ensure best practices, and drive architectural decisions. Collaborate with stakeholders to align technical solutions with business goals.",
    },
    {
      title: "Frontend Developer",
      description:
        "Build responsive and interactive user interfaces using HTML, CSS, and JavaScript frameworks (e.g., React, Angular, Vue). Optimize applications for speed and scalability. Work closely with designers and backend developers to implement visually appealing and functional web applications.",
    },
    {
      title: "Backend Developer",
      description:
        "Develop server-side logic, APIs, and databases. Ensure high performance and responsiveness of applications. Integrate user-facing elements with server-side logic. Implement security and data protection measures. Collaborate with frontend developers to deliver seamless user experiences.",
    },
    {
      title: "Full Stack Developer",
      description:
        "Design, develop, and maintain both frontend and backend components of web applications. Work with databases, APIs, and user interfaces. Ensure cross-platform optimization and responsiveness. Troubleshoot and debug applications across the stack.",
    },
    {
      title: "Data Scientist",
      description:
        "Analyze and interpret complex data to assist decision-making. Develop statistical models and machine learning algorithms. Clean and preprocess data for analysis. Visualize data and communicate findings to stakeholders. Collaborate with engineering teams to implement data-driven solutions.",
    },
    {
      title: "Product Manager",
      description:
        "Define product vision, roadmap, and growth opportunities. Work with cross-functional teams to deliver products that meet customer needs. Gather and prioritize product requirements. Monitor market trends and competitive landscape. Ensure alignment between business goals and product development.",
    },
    {
      title: "UX/UI Designer",
      description:
        "Design user-centered interfaces that enhance user experience. Create wireframes, prototypes, and visual designs. Conduct user research and usability testing. Collaborate with developers to implement designs. Ensure consistency with brand guidelines and accessibility standards.",
    },
    {
      title: "DevOps Engineer",
      description:
        "Automate and optimize deployment pipelines. Manage infrastructure as code. Monitor system performance and reliability. Implement security best practices. Collaborate with development and operations teams to improve scalability and efficiency.",
    },
    {
      title: "QA Engineer",
      description:
        "Develop and execute test plans to ensure software quality. Identify, document, and track bugs. Automate testing processes. Collaborate with developers to resolve issues. Ensure compliance with industry standards and best practices.",
    },
  ];

  return (
    <div className="min-h-screen bg-background p-4 sm:p-6 lg:p-8 relative">
      {isUploading && (
        <LoadingScreen tips={cvTips} onCancel={() => setIsUploading(false)} />
      )}

      <div className="max-w-7xl mx-auto">
        {/* Header with clear title and progress */}
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold mb-2">
            ResumeIQ
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Upload your CV and get instant feedback on its quality and
            completeness
          </p>

          {/* Progress indicator */}
          <div className="mt-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium">
                Completion: {completionPercentage}%
              </span>
              <span className="text-sm text-muted-foreground">
                {completionPercentage === 100
                  ? "Ready to submit!"
                  : "Complete all fields to continue"}
              </span>
            </div>
            <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all"
                style={{ width: `${completionPercentage}%` }}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Left Column: Upload Section */}
          <div className="space-y-6 px-1">
            {/* Upload Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="h-6 w-6" />
                  Upload Your CV
                </CardTitle>
                <CardDescription>
                  Supported format: PDF (max 5MB)
                </CardDescription>
              </CardHeader>
              <CardContent>
                {!file ? (
                  <div
                    {...getRootProps()}
                    className={`border-2 border-dashed rounded-lg p-8 sm:p-12 text-center cursor-pointer transition-all ${
                      isDragActive
                        ? "border-primary bg-primary/10"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    <input {...getInputProps()} />
                    <div className="mb-4">
                      <Upload className="mx-auto h-10 w-10 text-muted-foreground" />
                    </div>
                    {isDragActive ? (
                      <p className="text-primary font-medium text-lg">
                        Drop your CV file here
                      </p>
                    ) : (
                      <>
                        <p className="text-muted-foreground text-lg mb-1">
                          Drag and drop your CV file here
                        </p>
                        <p className="text-sm text-muted-foreground/80">
                          or{" "}
                          <span className="text-primary font-medium">
                            click to browse
                          </span>
                        </p>
                      </>
                    )}
                  </div>
                ) : (
                  <div className="border-2 border-primary rounded-lg p-4 sm:p-6">
                    <div className="flex items-start gap-4">
                      <div className="bg-primary/10 p-3 rounded-lg flex-shrink-0">
                        <FileText
                          className="h-8 w-8 text-primary"
                          weight="fill"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-medium text-lg truncate">
                            Selected File
                          </h3>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={removeFile}
                            disabled={isUploading}
                            className="text-destructive hover:text-destructive/80 h-8 w-8"
                            aria-label="Remove file"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>

                        <div className="mb-4">
                          <p className="font-medium truncate mb-1">
                            {file.name}
                          </p>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span>{formatFileSize(file.size)}</span>
                            <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs">
                              PDF
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Job Details */}
          <div className="space-y-6 px-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Info className="h-6 w-6" />
                  Job Posting Details
                </CardTitle>
                <CardDescription>
                  Help us evaluate your CV against the specific role you&apos;re
                  targeting
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Job Title Field */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Label htmlFor="job-title" className="font-medium">
                      Job Title <span className="text-destructive">*</span>
                    </Label>
                    <Question
                      className="h-4 w-4 text-muted-foreground cursor-help"
                      onClick={() =>
                        alert(
                          "Enter the exact job title from the posting you're applying to"
                        )
                      }
                    />
                  </div>
                  <Input
                    id="job-title"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    placeholder="e.g., Senior Software Engineer"
                    className="text-base"
                  />
                  {jobTitle.trim().length > 0 && (
                    <p className="text-sm text-muted-foreground mt-1">
                      {jobTitle.trim().length} characters
                    </p>
                  )}
                </div>

                {/* Job Description Field */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Label htmlFor="job-description" className="font-medium">
                      Job Description{" "}
                      <span className="text-destructive">*</span>
                    </Label>
                    <Question
                      className="h-4 w-4 text-muted-foreground cursor-help"
                      onClick={() =>
                        alert(
                          "Paste the full job description to get the most accurate evaluation"
                        )
                      }
                    />
                  </div>
                  <Textarea
                    id="job-description"
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    placeholder="Paste the complete job description here..."
                    className="min-h-[200px] text-base"
                  />
                  {jobDescription.trim().length > 0 && (
                    <p className="text-sm text-muted-foreground mt-1">
                      {jobDescription.trim().length} characters
                    </p>
                  )}
                </div>

                {/* Example Job Titles */}
                <div className="pt-4 border-t border-border/50">
                  <h4 className="font-medium mb-3 flex items-center gap-2">
                    <Info className="h-4 w-4" />
                    Example Job Titles
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {exampleJobDescriptions.slice(0, 5).map((job, index) => (
                      <Button
                        key={index}
                        variant="outline"
                        size="sm"
                        className="h-8 px-3 text-sm"
                        onClick={() => {
                          setJobTitle(job.title);
                          setJobDescription(job.description);
                        }}
                      >
                        {job.title}
                      </Button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Submit Section - Full width */}
        <div className="mt-8 pt-6 border-t border-border/50 sticky !z-40 px-8 bottom-0 pb-6 left-0 right-0 bg-white ">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div
                className={`p-2 rounded-full ${
                  completionPercentage === 100
                    ? "bg-green-100"
                    : "bg-yellow-100"
                }`}
              >
                {completionPercentage === 100 ? (
                  <CheckCircle
                    className="h-5 w-5 text-green-600"
                    weight="fill"
                  />
                ) : (
                  <Info className="h-5 w-5 text-yellow-600" weight="fill" />
                )}
              </div>
              <div>
                <p className="font-medium">
                  {completionPercentage === 100
                    ? "All ready!"
                    : "Complete all fields"}
                </p>
                <p className="text-sm text-muted-foreground">
                  {completionPercentage === 100
                    ? "Your CV is ready for evaluation"
                    : "Fill in all required information to continue"}
                </p>
              </div>
            </div>

            <Button
              onClick={uploadFile}
              disabled={isUploading || !file || !jobTitle || !jobDescription}
              className="w-full sm:w-auto px-8 py-3 text-lg font-medium"
              size="lg"
            >
              {isUploading ? (
                <>
                  <span className="animate-pulse">Processing</span>...
                </>
              ) : (
                <>Evaluate My CV</>
              )}
            </Button>
          </div>

          {/* Status messages */}
          {uploadStatus === "error" && (
            <div className="mt-4 p-4 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive flex items-center gap-3">
              <X className="h-5 w-5 text-destructive" weight="bold" />
              <div>
                <p className="font-medium">Submission failed</p>
                <p className="text-sm text-destructive/80">
                  Please check your connection and try again.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
