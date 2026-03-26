/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { CheckCircle2, XCircle, ChevronLeft, ChevronDown, ChevronUp, AlertTriangle } from "lucide-react";
import { Check, X } from "@phosphor-icons/react";
import { useAutoAnimate } from "@formkit/auto-animate/react";

interface EvaluationResult {
  accessibilityResult: {
    isReadable: boolean;
  };
  filePropertiesResult: {
    isNameFormattedRight: boolean;
    isNumberOfPagesOk: boolean;
  };
  presenceResults: {
    certifications: boolean;
    contacts: boolean;
    education: boolean;
    language: boolean;
    legalAllow: boolean;
    name: boolean;
    skills: boolean;
    work: boolean;
  };
  jobAffinityResult?: {
    isAffinity: boolean;
    description: string;
  };
}

export default function ResultsPage() {
  const router = useRouter();

  const [personalInfoAnimate] = useAutoAnimate();
  const [professionalAnimate] = useAutoAnimate();
  const [additionalInfoAnimate] = useAutoAnimate();
  const [documentPropsAnimate] = useAutoAnimate();
  // const [accessibilityAnimate] = useAutoAnimate();
  const [jobAffinityAnimate] = useAutoAnimate();

  const [evaluationResult, setEvaluationResult] = useState<EvaluationResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [collapsedSections, setCollapsedSections] = useState({
    personalInfo: true,
    professional: true,
    additionalInfo: true,
    documentProps: true,
    accessibility: true,
    jobAffinity: true
  });

  useEffect(() => {
    const storedResult = sessionStorage.getItem("evaluationResult");
    
    if (storedResult) {
      try {
        const parsedResult = JSON.parse(storedResult);
        
        const personalInfoHasIssues = !parsedResult.presenceResults.name || !parsedResult.presenceResults.contacts;
        const professionalHasIssues = !parsedResult.presenceResults.education || 
                                        !parsedResult.presenceResults.work || 
                                        !parsedResult.presenceResults.skills || 
                                        !parsedResult.presenceResults.certifications;
        const additionalInfoHasIssues = !parsedResult.presenceResults.language || !parsedResult.presenceResults.legalAllow;
        const documentPropsHasIssues = !parsedResult.filePropertiesResult.isNameFormattedRight || 
                                       !parsedResult.filePropertiesResult.isNumberOfPagesOk;
        const accessibilityHasIssues = !parsedResult.accessibilityResult.isReadable;
        const jobAffinityHasIssues = parsedResult.jobAffinityResult && !parsedResult.jobAffinityResult.isAffinity;

        setEvaluationResult(parsedResult);
        setCollapsedSections({
          personalInfo: !personalInfoHasIssues,
          professional: !professionalHasIssues,
          additionalInfo: !additionalInfoHasIssues,
          documentProps: !documentPropsHasIssues,
          accessibility: !accessibilityHasIssues,
          jobAffinity: !jobAffinityHasIssues
        });
        setIsLoading(false);
      } catch {
        setError("Failed to load evaluation results");
        setIsLoading(false);
      }
    } else {
      setError("No evaluation results found");
      setIsLoading(false);
    }
  }, []);

  const goBack = () => {
    router.push("/");
  };

  const toggleSection = (section: keyof typeof collapsedSections) => {
    setCollapsedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background p-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-2 mb-6">
            <Button variant="ghost" size="icon" onClick={goBack}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <h1 className="text-2xl font-bold">CV Evaluation Results</h1>
          </div>
          <div className="flex justify-center items-center h-64">
            <p className="text-muted-foreground">Loading results...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !evaluationResult) {
    return (
      <div className="min-h-screen bg-background p-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-2 mb-6">
            <Button variant="ghost" size="icon" onClick={goBack}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <h1 className="text-2xl font-bold">CV Evaluation Results</h1>
          </div>
          <Card className="mt-8">
            <CardContent className="text-center py-12">
              <XCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">Error Loading Results</h3>
              <p className="text-muted-foreground">
                {error || "No evaluation results found. Please upload your CV again."}
              </p>
              <Button onClick={goBack} className="mt-6">
                Back to Upload
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const renderStatusIcon = (status: boolean) => {
    return status ? (
      <Check className="h-5 w-5 text-green-500" weight="bold" />
    ) : (
      <X className="h-5 w-5 text-destructive" weight="bold" />
    );
  };

  const renderImprovementSuggestion = (checkName: string, status: boolean) => {
    if (status) return null;
    
    const suggestions: Record<string, string> = {
      name: "Ensure your full name is clearly visible at the top of your CV.",
      contacts: "Include professional contact information (email, phone) that's easy to find.",
      education: "Add your education history with degrees, institutions, and dates.",
      work: "Include detailed work experience with job titles, companies, dates, and responsibilities.",
      skills: "Create a dedicated skills section listing your technical and soft skills.",
      certifications: "Add any relevant certifications with issuing organizations and dates.",
      language: "List languages you speak with proficiency levels (e.g., Fluent, Intermediate).",
      legalAllow: "Include a privacy statement or consent for data processing.",
      isNameFormattedRight: "Use a professional filename format: 'FirstName_LastName_CV.pdf'.",
      isNumberOfPagesOk: "Keep your CV concise (1-2 pages maximum for most roles).",
      isReadable: "Use standard fonts, sufficient contrast, and proper heading hierarchy."
    };
    
    return suggestions[checkName] || "Consider reviewing this section for improvement.";
  };

  const sectionHasAllPassed = (items: Record<string, boolean>) => {
    return Object.values(items).every(status => status);
  };



  const personalInfoSection = {
    title: "Personal Information & Contact Details",
    description: "Essential identification and contact information that recruiters need to reach you.",
    items: {
      name: {
        label: "Full Name",
        description: "Your complete name should be prominently displayed and easily readable.",
        status: evaluationResult.presenceResults.name
      },
      contacts: {
        label: "Contact Information", 
        description: "Professional email address and phone number for recruiters to contact you.",
        status: evaluationResult.presenceResults.contacts
      }
    }
  };

  const professionalSection = {
    title: "Professional Qualifications",
    description: "Core professional information that demonstrates your qualifications for the role.",
    items: {
      education: {
        label: "Education History",
        description: "Your academic background including degrees, institutions, and graduation dates.",
        status: evaluationResult.presenceResults.education
      },
      work: {
        label: "Work Experience",
        description: "Detailed employment history with job titles, companies, dates, and key responsibilities.",
        status: evaluationResult.presenceResults.work
      },
      skills: {
        label: "Skills Section",
        description: "Dedicated section listing your technical and soft skills relevant to the position.",
        status: evaluationResult.presenceResults.skills
      },
      certifications: {
        label: "Certifications",
        description: "Professional certifications that validate your expertise and qualifications.",
        status: evaluationResult.presenceResults.certifications
      }
    }
  };

  const additionalInfoSection = {
    title: "Additional Information",
    description: "Supplementary details that enhance your professional profile.",
    items: {
      language: {
        label: "Language Proficiency",
        description: "Languages you speak and your proficiency level in each.",
        status: evaluationResult.presenceResults.language
      },
      legalAllow: {
        label: "Data Processing Consent",
        description: "Statement allowing processing of your personal data for recruitment purposes.",
        status: evaluationResult.presenceResults.legalAllow
      }
    }
  };

  const documentPropsSection = {
    title: "Document Properties",
    description: "Technical aspects of your CV file that affect professional presentation.",
    items: {
      isNameFormattedRight: {
        label: "File Naming Convention",
        description: "Professional filename that includes your name (e.g., John_Doe_CV.pdf).",
        status: evaluationResult.filePropertiesResult.isNameFormattedRight
      },
      isNumberOfPagesOk: {
        label: "Document Length",
        description: "Appropriate CV length for your experience level and target role.",
        status: evaluationResult.filePropertiesResult.isNumberOfPagesOk
      }
    }
  };

  // const accessibilitySection = {
  //   title: "Accessibility & Readability",
  //   description: "How easily recruiters and ATS systems can read and process your CV.",
  //   items: {
  //     isReadable: {
  //       label: "Document Readability",
  //       description: "Proper formatting, fonts, and structure for easy reading by humans and machines.",
  //       status: evaluationResult.accessibilityResult.isReadable
  //     }
  //   }
  // };





  const presenceResults = evaluationResult.presenceResults;
  const presenceScore = Object.values(presenceResults).filter(Boolean).length;
  const totalPresenceItems = Object.keys(presenceResults).length;
  const presencePercentage = Math.round((presenceScore / totalPresenceItems) * 100);

  const fileProperties = evaluationResult.filePropertiesResult;
  const fileScore = Object.values(fileProperties).filter(Boolean).length;
  const totalFileItems = Object.keys(fileProperties).length;
  const filePercentage = Math.round((fileScore / totalFileItems) * 100);

  const accessibility = evaluationResult.accessibilityResult;
  const accessibilityScore = accessibility.isReadable ? 100 : 0;

  const overallScore = Math.round(
    (presencePercentage * 0.6 + filePercentage * 0.3 + accessibilityScore * 0.1)
  );

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-2 mb-6">
          <Button variant="ghost" size="icon" onClick={goBack}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-2xl font-bold">CV Evaluation Results</h1>
        </div>

        {/* Overall Score Card */}
        <Card className="mb-8">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground">Overall Score</p>
                <div className="flex items-center gap-2 mt-1">
                  <h2 className="text-4xl font-bold">{overallScore}%</h2>
                  {overallScore >= 80 ? (
                    <CheckCircle2 className="h-8 w-8 text-green-500" />
                  ) : overallScore >= 50 ? (
                    <div className="h-8 w-8 rounded-full bg-yellow-500/20 flex items-center justify-center">
                      <span className="text-yellow-600 font-bold">!</span>
                    </div>
                  ) : (
                    <XCircle className="h-8 w-8 text-destructive" />
                  )}
                </div>
              </div>
              <div className="text-right">
                <p className="text-muted-foreground text-sm">CV Quality Assessment</p>
                {overallScore >= 80 && (
                  <p className="text-green-600 font-medium">Excellent</p>
                )}
                {overallScore >= 50 && overallScore < 80 && (
                  <p className="text-yellow-600 font-medium">Needs Improvement</p>
                )}
                {overallScore < 50 && (
                  <p className="text-destructive font-medium">Needs Significant Work</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Collapsible Results Sections */}
        <div className="space-y-6">
          {/* Personal Information Section */}
          <Card ref={personalInfoAnimate}>
            <CardHeader className="cursor-pointer" onClick={() => toggleSection('personalInfo')}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-full ${sectionHasAllPassed({
                    name: personalInfoSection.items.name.status,
                    contacts: personalInfoSection.items.contacts.status
                  }) ? 'bg-green-100' : 'bg-yellow-100'}`}>
                    {sectionHasAllPassed({
                      name: personalInfoSection.items.name.status,
                      contacts: personalInfoSection.items.contacts.status
                    }) ? (
                      <CheckCircle2 className="h-5 w-5 text-green-600" />
                    ) : (
                      <AlertTriangle className="h-5 w-5 text-yellow-600" />
                    )}
                  </div>
                  <div>
                    <CardTitle>{personalInfoSection.title}</CardTitle>
                    <CardDescription className="mt-1">{personalInfoSection.description}</CardDescription>
                  </div>
                </div>
                {collapsedSections.personalInfo ? (
                  <ChevronDown className="h-5 w-5 text-muted-foreground" />
                ) : (
                  <ChevronUp className="h-5 w-5 text-muted-foreground" />
                )}
              </div>
            </CardHeader>
            {!collapsedSections.personalInfo && (
              <CardContent className="space-y-4">
                {Object.entries(personalInfoSection.items).map(([key, item]) => (
                  <div key={key} className="border rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <div className="mt-1">
                        {renderStatusIcon(item.status)}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium mb-1">{item.label}</h4>
                        <p className="text-sm text-muted-foreground mb-2">{item.description}</p>
                        {!item.status && (
                          <div className="flex items-start gap-2 p-3 bg-yellow-50/50 rounded-md mt-2">
                            <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5" />
                            <p className="text-sm text-yellow-700">
                              {renderImprovementSuggestion(key, item.status)}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            )}
          </Card>

          {/* Professional Qualifications Section */}
          <Card ref={professionalAnimate}>
            <CardHeader className="cursor-pointer" onClick={() => toggleSection('professional')}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-full ${sectionHasAllPassed({
                    education: professionalSection.items.education.status,
                    work: professionalSection.items.work.status,
                    skills: professionalSection.items.skills.status,
                    certifications: professionalSection.items.certifications.status
                  }) ? 'bg-green-100' : 'bg-yellow-100'}`}>
                    {sectionHasAllPassed({
                      education: professionalSection.items.education.status,
                      work: professionalSection.items.work.status,
                      skills: professionalSection.items.skills.status,
                      certifications: professionalSection.items.certifications.status
                    }) ? (
                      <CheckCircle2 className="h-5 w-5 text-green-600" />
                    ) : (
                      <AlertTriangle className="h-5 w-5 text-yellow-600" />
                    )}
                  </div>
                  <div>
                    <CardTitle>{professionalSection.title}</CardTitle>
                    <CardDescription className="mt-1">{professionalSection.description}</CardDescription>
                  </div>
                </div>
                {collapsedSections.professional ? (
                  <ChevronDown className="h-5 w-5 text-muted-foreground" />
                ) : (
                  <ChevronUp className="h-5 w-5 text-muted-foreground" />
                )}
              </div>
            </CardHeader>
            {!collapsedSections.professional && (
              <CardContent className="space-y-4">
                {Object.entries(professionalSection.items).map(([key, item]) => (
                  <div key={key} className="border rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <div className="mt-1">
                        {renderStatusIcon(item.status)}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium mb-1">{item.label}</h4>
                        <p className="text-sm text-muted-foreground mb-2">{item.description}</p>
                        {!item.status && (
                          <div className="flex items-start gap-2 p-3 bg-yellow-50/50 rounded-md mt-2">
                            <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5" />
                            <p className="text-sm text-yellow-700">
                              {renderImprovementSuggestion(key, item.status)}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            )}
          </Card>

          {/* Additional Information Section */}
          <Card ref={additionalInfoAnimate}>
            <CardHeader className="cursor-pointer" onClick={() => toggleSection('additionalInfo')}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-full ${sectionHasAllPassed({
                    language: additionalInfoSection.items.language.status,
                    legalAllow: additionalInfoSection.items.legalAllow.status
                  }) ? 'bg-green-100' : 'bg-yellow-100'}`}>
                    {sectionHasAllPassed({
                      language: additionalInfoSection.items.language.status,
                      legalAllow: additionalInfoSection.items.legalAllow.status
                    }) ? (
                      <CheckCircle2 className="h-5 w-5 text-green-600" />
                    ) : (
                      <AlertTriangle className="h-5 w-5 text-yellow-600" />
                    )}
                  </div>
                  <div>
                    <CardTitle>{additionalInfoSection.title}</CardTitle>
                    <CardDescription className="mt-1">{additionalInfoSection.description}</CardDescription>
                  </div>
                </div>
                {collapsedSections.additionalInfo ? (
                  <ChevronDown className="h-5 w-5 text-muted-foreground" />
                ) : (
                  <ChevronUp className="h-5 w-5 text-muted-foreground" />
                )}
              </div>
            </CardHeader>
            {!collapsedSections.additionalInfo && (
              <CardContent className="space-y-4">
                {Object.entries(additionalInfoSection.items).map(([key, item]) => (
                  <div key={key} className="border rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <div className="mt-1">
                        {renderStatusIcon(item.status)}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium mb-1">{item.label}</h4>
                        <p className="text-sm text-muted-foreground mb-2">{item.description}</p>
                        {!item.status && (
                          <div className="flex items-start gap-2 p-3 bg-yellow-50/50 rounded-md mt-2">
                            <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5" />
                            <p className="text-sm text-yellow-700">
                              {renderImprovementSuggestion(key, item.status)}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            )}
          </Card>

          {/* Document Properties Section */}
          <Card ref={documentPropsAnimate}>
            <CardHeader className="cursor-pointer" onClick={() => toggleSection('documentProps')}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-full ${sectionHasAllPassed({
                    isNameFormattedRight: documentPropsSection.items.isNameFormattedRight.status,
                    isNumberOfPagesOk: documentPropsSection.items.isNumberOfPagesOk.status
                  }) ? 'bg-green-100' : 'bg-yellow-100'}`}>
                    {sectionHasAllPassed({
                      isNameFormattedRight: documentPropsSection.items.isNameFormattedRight.status,
                      isNumberOfPagesOk: documentPropsSection.items.isNumberOfPagesOk.status
                    }) ? (
                      <CheckCircle2 className="h-5 w-5 text-green-600" />
                    ) : (
                      <AlertTriangle className="h-5 w-5 text-yellow-600" />
                    )}
                  </div>
                  <div>
                    <CardTitle>{documentPropsSection.title}</CardTitle>
                    <CardDescription className="mt-1">{documentPropsSection.description}</CardDescription>
                  </div>
                </div>
                {collapsedSections.documentProps ? (
                  <ChevronDown className="h-5 w-5 text-muted-foreground" />
                ) : (
                  <ChevronUp className="h-5 w-5 text-muted-foreground" />
                )}
              </div>
            </CardHeader>
            {!collapsedSections.documentProps && (
              <CardContent className="space-y-4">
                {Object.entries(documentPropsSection.items).map(([key, item]) => (
                  <div key={key} className="border rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <div className="mt-1">
                        {renderStatusIcon(item.status)}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium mb-1">{item.label}</h4>
                        <p className="text-sm text-muted-foreground mb-2">{item.description}</p>
                        {!item.status && (
                          <div className="flex items-start gap-2 p-3 bg-yellow-50/50 rounded-md mt-2">
                            <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5" />
                            <p className="text-sm text-yellow-700">
                              {renderImprovementSuggestion(key, item.status)}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            )}
          </Card>

          {/* Job Affinity Section */}
          {evaluationResult.jobAffinityResult && (
            <Card ref={jobAffinityAnimate}>
              <CardHeader className="cursor-pointer" onClick={() => toggleSection('jobAffinity')}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-full ${evaluationResult.jobAffinityResult.isAffinity ? 'bg-green-100' : 'bg-yellow-100'}`}>
                      {evaluationResult.jobAffinityResult.isAffinity ? (
                        <CheckCircle2 className="h-5 w-5 text-green-600" />
                      ) : (
                        <AlertTriangle className="h-5 w-5 text-yellow-600" />
                      )}
                    </div>
                    <div>
                      <CardTitle>Job Affinity</CardTitle>
                      <CardDescription className="mt-1">How well your CV matches the target job description.</CardDescription>
                    </div>
                  </div>
                  {collapsedSections.jobAffinity ? (
                    <ChevronDown className="h-5 w-5 text-muted-foreground" />
                  ) : (
                    <ChevronUp className="h-5 w-5 text-muted-foreground" />
                  )}
                </div>
              </CardHeader>
              {!collapsedSections.jobAffinity && (
                <CardContent className="space-y-4">
                  <div className="border rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <div className="mt-1">
                        {renderStatusIcon(evaluationResult.jobAffinityResult.isAffinity)}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium mb-1">
                          {evaluationResult.jobAffinityResult.isAffinity ? "Good Match" : "Low Match"}
                        </h4>
                        <p className="text-sm text-muted-foreground mb-2">
                          {evaluationResult.jobAffinityResult.description}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              )}
            </Card>
          )}

          {/* Accessibility Section */}
          {/* <Card ref={accessibilityAnimate}>
            <CardHeader className="cursor-pointer" onClick={() => toggleSection('accessibility')}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-full ${sectionHasAllPassed({
                    isReadable: accessibilitySection.items.isReadable.status
                  }) ? 'bg-green-100' : 'bg-yellow-100'}`}>
                    {sectionHasAllPassed({
                      isReadable: accessibilitySection.items.isReadable.status
                    }) ? (
                      <CheckCircle2 className="h-5 w-5 text-green-600" />
                    ) : (
                      <AlertTriangle className="h-5 w-5 text-yellow-600" />
                    )}
                  </div>
                  <div>
                    <CardTitle>{accessibilitySection.title}</CardTitle>
                    <CardDescription className="mt-1">{accessibilitySection.description}</CardDescription>
                  </div>
                </div>
                {collapsedSections.accessibility ? (
                  <ChevronDown className="h-5 w-5 text-muted-foreground" />
                ) : (
                  <ChevronUp className="h-5 w-5 text-muted-foreground" />
                )}
              </div>
            </CardHeader>
            {!collapsedSections.accessibility && (
              <CardContent className="space-y-4">
                {Object.entries(accessibilitySection.items).map(([key, item]) => (
                  <div key={key} className="border rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <div className="mt-1">
                        {renderStatusIcon(item.status)}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium mb-1">{item.label}</h4>
                        <p className="text-sm text-muted-foreground mb-2">{item.description}</p>
                        {!item.status && (
                          <div className="flex items-start gap-2 p-3 bg-yellow-50/50 rounded-md mt-2">
                            <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5" />
                            <p className="text-sm text-yellow-700">
                              {renderImprovementSuggestion(key, item.status)}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            )}
          </Card> */}
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex gap-4 justify-center">
          <Button variant="outline" onClick={goBack}>
            <ChevronLeft className="h-4 w-4 mr-2" />
            Upload Another CV
          </Button>
          <Button onClick={() => window.print()}>
            Print Results
          </Button>
        </div>
      </div>
    </div>
  );
}