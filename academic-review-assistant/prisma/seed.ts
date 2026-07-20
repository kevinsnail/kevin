import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const defaultRubric = [
  {
    key: "topic_value",
    label: "Topic Value",
    weight: 12,
    description:
      "Assesses whether the topic is relevant, meaningful, and suitable for an academic English writing task.",
  },
  {
    key: "content_completeness",
    label: "Content Completeness",
    weight: 14,
    description:
      "Evaluates whether the title, abstract, body, conclusion, and references form a complete academic paper.",
  },
  {
    key: "structure_logic",
    label: "Structure and Logic",
    weight: 14,
    description:
      "Evaluates whether the writing follows a coherent structure and maintains clear transitions between ideas.",
  },
  {
    key: "argument_quality",
    label: "Argument Quality",
    weight: 14,
    description:
      "Measures whether claims are supported by evidence, examples, and sufficient explanation.",
  },
  {
    key: "language_quality",
    label: "English Language Quality",
    weight: 14,
    description:
      "Measures grammar, vocabulary, academic style, readability, and precision of language.",
  },
  {
    key: "academic_norms",
    label: "Academic Norms",
    weight: 12,
    description:
      "Checks citation style, reference consistency, academic tone, and responsible use of sources.",
  },
  {
    key: "innovation",
    label: "Innovation",
    weight: 8,
    description:
      "Measures whether the paper shows independent thinking, new insight, or an interesting analytical angle.",
  },
  {
    key: "overall_completion",
    label: "Overall Completion",
    weight: 12,
    description:
      "Reflects the general readiness of the paper for submission after considering all dimensions together.",
  },
];

const paperText = `The Influence of Social Media on College Students' Academic Writing

Abstract
This paper discuss how social media influence college students academic writing. The study tries to explain why many students write more quickly but not always more clearly after they use social platforms everyday. It also argue that teachers should not simply ban these tools, because they can also support collaboration and idea sharing. However, the paper only partly explains how these benefits can be guided in classroom practice.

Keywords
social media; academic writing; college students; digital literacy

Introduction
In recent years, social media has become one of the most common communication tools among university students. Many students use apps such as WeChat, TikTok, and Instagram every day, and this phenomenon is very popular in campus life. Because students spend a lot of time on these platforms, their writing habits are changed deeply by short posts, rapid feedback, and informal language. This paper wants to explore whether social media improve or weaken academic writing performance.

Social Media Changes Writing Habits
Students often write in a short and direct way on social media, and this style enter into their academic essays. For example, some students use spoken expressions in formal assignments, and some sentences are too short to show complex thinking. At the same time, students can get ideas from others very fast, so they maybe generate topics more efficiently. This section says social media changes writing habits. This section also says social media changes writing habits in a similar way.

Benefits for Academic Writing
There are also some positive effects. Social media platforms help students collect information quickly and allow peer communication. When students see many online opinions, they can compare different views and improve critical thinking. This is helpful, but the paragraph does not fully explain how critical thinking is transferred into stronger thesis statements or paragraph development. Moreover, the paper says these tools are useful, therefore they are useful for all students, which is a jump in logic.

Problems and Challenges
Although there are benefits, social media also bring many problems. Students are easy to copy attractive phrases without careful citation, which may cause plagiarism risk. Some students also use vocabulary that is fashionable but not accurate in academic contexts. If students depend on fragmented reading, their essay organization may become weak and difficult to follow. The paper mentions this risk, but it does not provide enough concrete examples or classroom evidence.

Teaching Suggestions
Teachers can guide students to use social media in a more academic way. For instance, teachers may ask students to summarize online discussions in formal English and compare informal expressions with revised academic versions. Another method is asking students to record useful references when they borrow ideas from online spaces. These strategies is practical, but the section needs a clearer link to the research question stated in the introduction.

Conclusion
In conclusion, social media has both positive and negative influence on college students' academic writing. It can make communication faster and idea sharing easier, but it may also reduce formality and logical depth. Teachers should guide students carefully. This conclusion summarizes the discussion, but it does not fully answer to what extent social media improve or weaken academic writing performance, which was the central research question.

References
Chen, L. (2022). Digital Literacy in Higher Education. Journal of Modern Education, 12(3), 22-29.
Wang, T. (2023). Informal Language and Student Writing. English Teaching Review, 8(2), 14-20.`;

function createSections(paperId: string) {
  const blocks = [
    ["title", "Title", "The Influence of Social Media on College Students' Academic Writing"],
    [
      "abstract",
      "Abstract",
      "This paper discuss how social media influence college students academic writing. The study tries to explain why many students write more quickly but not always more clearly after they use social platforms everyday. It also argue that teachers should not simply ban these tools, because they can also support collaboration and idea sharing. However, the paper only partly explains how these benefits can be guided in classroom practice.",
    ],
    ["keywords", "Keywords", "social media; academic writing; college students; digital literacy"],
    [
      "introduction",
      "Introduction",
      "In recent years, social media has become one of the most common communication tools among university students. Many students use apps such as WeChat, TikTok, and Instagram every day, and this phenomenon is very popular in campus life. Because students spend a lot of time on these platforms, their writing habits are changed deeply by short posts, rapid feedback, and informal language. This paper wants to explore whether social media improve or weaken academic writing performance.",
    ],
    [
      "body",
      "Social Media Changes Writing Habits",
      "Students often write in a short and direct way on social media, and this style enter into their academic essays. For example, some students use spoken expressions in formal assignments, and some sentences are too short to show complex thinking. At the same time, students can get ideas from others very fast, so they maybe generate topics more efficiently. This section says social media changes writing habits. This section also says social media changes writing habits in a similar way.",
    ],
    [
      "body",
      "Benefits for Academic Writing",
      "There are also some positive effects. Social media platforms help students collect information quickly and allow peer communication. When students see many online opinions, they can compare different views and improve critical thinking. This is helpful, but the paragraph does not fully explain how critical thinking is transferred into stronger thesis statements or paragraph development. Moreover, the paper says these tools are useful, therefore they are useful for all students, which is a jump in logic.",
    ],
    [
      "body",
      "Problems and Challenges",
      "Although there are benefits, social media also bring many problems. Students are easy to copy attractive phrases without careful citation, which may cause plagiarism risk. Some students also use vocabulary that is fashionable but not accurate in academic contexts. If students depend on fragmented reading, their essay organization may become weak and difficult to follow. The paper mentions this risk, but it does not provide enough concrete examples or classroom evidence.",
    ],
    [
      "body",
      "Teaching Suggestions",
      "Teachers can guide students to use social media in a more academic way. For instance, teachers may ask students to summarize online discussions in formal English and compare informal expressions with revised academic versions. Another method is asking students to record useful references when they borrow ideas from online spaces. These strategies is practical, but the section needs a clearer link to the research question stated in the introduction.",
    ],
    [
      "conclusion",
      "Conclusion",
      "In conclusion, social media has both positive and negative influence on college students' academic writing. It can make communication faster and idea sharing easier, but it may also reduce formality and logical depth. Teachers should guide students carefully. This conclusion summarizes the discussion, but it does not fully answer to what extent social media improve or weaken academic writing performance, which was the central research question.",
    ],
    [
      "references",
      "References",
      "Chen, L. (2022). Digital Literacy in Higher Education. Journal of Modern Education, 12(3), 22-29.\nWang, T. (2023). Informal Language and Student Writing. English Teaching Review, 8(2), 14-20.",
    ],
  ];

  return blocks.map(([type, title, content], index) => ({
    paperId,
    type,
    title,
    content,
    order: index,
  }));
}

function createComments(paperId: string, sections: { id: string; title: string }[]) {
  const byTitle = Object.fromEntries(sections.map((section) => [section.title, section.id]));

  const comments = [
    {
      section: "Abstract",
      paragraphId: "abstract-1",
      originalText: "This paper discuss how social media influence college students academic writing.",
      revisedText: "This paper discusses how social media influence college students' academic writing.",
      category: "grammar",
      severity: "minor",
      issueType: "subject_verb_agreement",
      reason: "The subject is singular and the possessive form is required.",
      explanation: "Correcting agreement and missing apostrophe improves grammatical accuracy in the abstract.",
      startIndex: 75,
      endIndex: 149,
    },
    {
      section: "Abstract",
      paragraphId: "abstract-1",
      originalText: "they use social platforms everyday",
      revisedText: "they use social platforms every day",
      category: "academic_style",
      severity: "minor",
      issueType: "word_choice",
      reason: "The phrase should be written as two words in formal academic English.",
      explanation: "Using the standard form strengthens academic register.",
      startIndex: 234,
      endIndex: 271,
    },
    {
      section: "Abstract",
      paragraphId: "abstract-1",
      originalText: "It also argue that teachers should not simply ban these tools",
      revisedText: "It also argues that teachers should not simply ban these tools",
      category: "grammar",
      severity: "minor",
      issueType: "subject_verb_agreement",
      reason: "The verb must agree with the singular subject.",
      explanation: "This change fixes a basic grammar issue in a prominent section.",
      startIndex: 273,
      endIndex: 335,
    },
    {
      section: "Introduction",
      paragraphId: "introduction-1",
      originalText: "this phenomenon is very popular in campus life",
      revisedText: "this phenomenon is highly visible in university life",
      category: "academic_style",
      severity: "suggestion",
      issueType: "chinglish",
      reason: "The original phrase sounds informal and translated directly from Chinese usage.",
      explanation: "A more idiomatic academic phrasing improves tone and readability.",
      startIndex: 611,
      endIndex: 656,
    },
    {
      section: "Introduction",
      paragraphId: "introduction-1",
      originalText: "their writing habits are changed deeply",
      revisedText: "their writing habits are significantly shaped",
      category: "clarity",
      severity: "suggestion",
      issueType: "awkward_expression",
      reason: "The original collocation is unnatural in English academic writing.",
      explanation: "The revision is more concise and idiomatic.",
      startIndex: 728,
      endIndex: 766,
    },
    {
      section: "Social Media Changes Writing Habits",
      paragraphId: "body-1",
      originalText: "this style enter into their academic essays",
      revisedText: "this style enters their academic essays",
      category: "grammar",
      severity: "minor",
      issueType: "verb_form",
      reason: "The verb form is incorrect and the preposition is unnecessary.",
      explanation: "This edit improves grammatical correctness and concision.",
      startIndex: 1047,
      endIndex: 1089,
    },
    {
      section: "Social Media Changes Writing Habits",
      paragraphId: "body-1",
      originalText: "they maybe generate topics more efficiently",
      revisedText: "they may generate topics more efficiently",
      category: "spelling",
      severity: "minor",
      issueType: "spelling",
      reason: "The modal verb should be written as two separate words.",
      explanation: "Correct spacing avoids an obvious language error.",
      startIndex: 1291,
      endIndex: 1334,
    },
    {
      section: "Social Media Changes Writing Habits",
      paragraphId: "body-1",
      originalText: "This section says social media changes writing habits. This section also says social media changes writing habits in a similar way.",
      revisedText:
        "This section should present a new example or analytical point instead of repeating the same claim twice.",
      category: "structure",
      severity: "major",
      issueType: "repetition",
      reason: "The paragraph repeats the same claim without adding evidence or development.",
      explanation: "Repeated statements reduce information density and weaken paragraph development.",
      startIndex: 1336,
      endIndex: 1464,
    },
    {
      section: "Benefits for Academic Writing",
      paragraphId: "body-2",
      originalText:
        "This is helpful, but the paragraph does not fully explain how critical thinking is transferred into stronger thesis statements or paragraph development.",
      revisedText:
        "Add a concrete example showing how online discussion leads to stronger thesis statements or paragraph support.",
      category: "argument",
      severity: "major",
      issueType: "insufficient_support",
      reason: "The claim about critical thinking is plausible but unsupported.",
      explanation: "The paragraph needs evidence to connect the claimed benefit with academic writing outcomes.",
      startIndex: 1769,
      endIndex: 1915,
    },
    {
      section: "Benefits for Academic Writing",
      paragraphId: "body-2",
      originalText:
        "the paper says these tools are useful, therefore they are useful for all students, which is a jump in logic",
      revisedText:
        "The paper should qualify this claim because usefulness may vary by student proficiency, task design, and guidance.",
      category: "logic",
      severity: "critical",
      issueType: "logical_leap",
      reason: "The conclusion generalizes from a limited premise without acknowledging variation.",
      explanation: "This is a core reasoning issue because the argument overextends its evidence.",
      startIndex: 1927,
      endIndex: 2034,
    },
    {
      section: "Problems and Challenges",
      paragraphId: "body-3",
      originalText: "Students are easy to copy attractive phrases",
      revisedText: "Students may easily copy attractive phrases",
      category: "grammar",
      severity: "minor",
      issueType: "predicate_structure",
      reason: "The predicate structure is not idiomatic in English.",
      explanation: "The revision uses a natural modal construction.",
      startIndex: 2124,
      endIndex: 2167,
    },
    {
      section: "Problems and Challenges",
      paragraphId: "body-3",
      originalText:
        "The paper mentions this risk, but it does not provide enough concrete examples or classroom evidence.",
      revisedText:
        "Add one example of problematic borrowing and one classroom observation or source to support this point.",
      category: "argument",
      severity: "major",
      issueType: "evidence_gap",
      reason: "The paragraph identifies a valid issue but does not substantiate it.",
      explanation: "Without evidence, the criticism remains too general for academic argumentation.",
      startIndex: 2438,
      endIndex: 2538,
    },
    {
      section: "Teaching Suggestions",
      paragraphId: "body-4",
      originalText: "These strategies is practical",
      revisedText: "These strategies are practical",
      category: "grammar",
      severity: "minor",
      issueType: "subject_verb_agreement",
      reason: "A plural subject requires a plural verb.",
      explanation: "This is a straightforward grammar correction.",
      startIndex: 2875,
      endIndex: 2903,
    },
    {
      section: "Teaching Suggestions",
      paragraphId: "body-4",
      originalText:
        "the section needs a clearer link to the research question stated in the introduction",
      revisedText:
        "Explicitly explain how each teaching strategy addresses whether social media improve or weaken academic writing performance.",
      category: "structure",
      severity: "major",
      issueType: "research_alignment",
      reason: "The practical suggestions are not clearly tied back to the stated research focus.",
      explanation: "The section needs a stronger bridge to the paper's central question.",
      startIndex: 2909,
      endIndex: 2992,
    },
    {
      section: "Conclusion",
      paragraphId: "conclusion-1",
      originalText: "positive and negative influence",
      revisedText: "positive and negative influences",
      category: "grammar",
      severity: "minor",
      issueType: "countable_noun",
      reason: "A plural countable noun is needed in this context.",
      explanation: "The revision matches standard usage in academic English.",
      startIndex: 3068,
      endIndex: 3099,
    },
    {
      section: "Conclusion",
      paragraphId: "conclusion-1",
      originalText:
        "it does not fully answer to what extent social media improve or weaken academic writing performance",
      revisedText:
        "The conclusion should explicitly state to what extent social media support or weaken academic writing and under what conditions.",
      category: "logic",
      severity: "critical",
      issueType: "unresolved_research_question",
      reason: "The conclusion restates the topic but does not resolve the research question.",
      explanation: "This affects the coherence of the entire paper because the final section does not close the argument.",
      startIndex: 3282,
      endIndex: 3382,
    },
  ];

  return comments.map((comment, index) => ({
    paperId,
    sectionId: byTitle[comment.section] ?? sections[0]?.id ?? "",
    paragraphId: comment.paragraphId,
    originalText: comment.originalText,
    revisedText: comment.revisedText,
    category: comment.category,
    severity: comment.severity,
    explanation: comment.explanation,
    reason: comment.reason,
    issueType: comment.issueType,
    status: "pending",
    source: "ai",
    order: index,
    startIndex: comment.startIndex,
    endIndex: comment.endIndex,
  }));
}

async function main() {
  await prisma.reviewComment.deleteMany();
  await prisma.reviewReport.deleteMany();
  await prisma.section.deleteMany();
  await prisma.paper.deleteMany();
  await prisma.rubricTemplate.deleteMany();
  await prisma.user.deleteMany();

  await prisma.user.create({
    data: {
      name: "Professor Lin",
      email: "teacher@academic-review.local",
      role: "teacher",
    },
  });

  await prisma.rubricTemplate.create({
    data: {
      name: "Default Academic Review Rubric",
      dimensionsJson: JSON.stringify(defaultRubric),
      targetLevel: "Upper-intermediate undergraduate writers",
      paperType: "English course paper",
      languageRequirement: "Formal academic English with clear thesis, paragraph unity, and evidence-based support.",
      wordCountRequirement: "1200-1800 words",
      enableInnovation: true,
      enableAcademicNorms: true,
      isDefault: true,
    },
  });

  const paper = await prisma.paper.create({
    data: {
      title: "The Influence of Social Media on College Students' Academic Writing",
      studentName: "Demo Student A",
      studentNumber: "DEMO-2024-001",
      courseName: "Advanced English Writing",
      assignmentName: "Argumentative Essay Draft 1",
      paperType: "English course paper",
      abstract:
        "This paper discuss how social media influence college students academic writing. The study tries to explain why many students write more quickly but not always more clearly after they use social platforms everyday. It also argue that teachers should not simply ban these tools, because they can also support collaboration and idea sharing. However, the paper only partly explains how these benefits can be guided in classroom practice.",
      keywords: "social media; academic writing; college students; digital literacy",
      originalText: paperText,
      revisedText: paperText,
      wordCount: 494,
      status: "reviewed",
      summary:
        "The draft identifies a timely topic and offers practical teaching ideas, but it needs stronger evidence, tighter logic, and multiple language-level corrections before it is ready for approval.",
      mode: "all",
      metadataJson: JSON.stringify({
        source: "demo",
        privacy: "demo-only",
        parseStatus: "parsed",
      }),
    },
  });

  const sections = await prisma.section.createManyAndReturn({
    data: createSections(paper.id),
  });

  await prisma.reviewComment.createMany({
    data: createComments(paper.id, sections),
  });

  const scores = [
    {
      dimension: "Topic Value",
      aiScore: 82,
      finalScore: 82,
      weight: 12,
      explanation: "The topic is current and relevant to university English writing, though the analytical scope remains broad.",
    },
    {
      dimension: "Content Completeness",
      aiScore: 76,
      finalScore: 76,
      weight: 14,
      explanation: "The paper contains all major parts, but the abstract and conclusion do not fully complete the analytical task.",
    },
    {
      dimension: "Structure and Logic",
      aiScore: 68,
      finalScore: 68,
      weight: 14,
      explanation: "Overall organization is recognizable, but paragraph development and transitions need revision.",
    },
    {
      dimension: "Argument Quality",
      aiScore: 66,
      finalScore: 66,
      weight: 14,
      explanation: "Several claims are plausible but under-supported, and one key paragraph over-generalizes its conclusion.",
    },
    {
      dimension: "English Language Quality",
      aiScore: 73,
      finalScore: 73,
      weight: 14,
      explanation: "The draft is readable, but there are repeated grammar, collocation, and academic-style issues.",
    },
    {
      dimension: "Academic Norms",
      aiScore: 74,
      finalScore: 74,
      weight: 12,
      explanation: "The tone is mostly appropriate, but citation practice and reference support need strengthening.",
    },
    {
      dimension: "Innovation",
      aiScore: 70,
      finalScore: 70,
      weight: 8,
      explanation: "The paper shows some pedagogical insight, although its argument still depends on familiar claims.",
    },
    {
      dimension: "Overall Completion",
      aiScore: 71,
      finalScore: 71,
      weight: 12,
      explanation: "The essay is a workable draft, but it still requires substantial revision before submission.",
    },
  ];

  await prisma.reviewReport.create({
    data: {
      paperId: paper.id,
      scoresJson: JSON.stringify(scores),
      overallComment:
        "This draft presents a meaningful classroom topic and shows awareness of both positive and negative influences of social media. The main weaknesses are repeated language errors, insufficient evidential support, and a conclusion that does not fully resolve the research question.",
      majorIssuesJson: JSON.stringify([
        "The benefits paragraph contains a logical leap from general usefulness to universal usefulness.",
        "Several paragraphs identify concerns but do not provide concrete examples or supporting evidence.",
        "The conclusion summarizes points but does not clearly answer the central research question.",
      ]),
      minorIssuesJson: JSON.stringify([
        "There are recurring subject-verb agreement issues.",
        "Some expressions sound translated rather than idiomatic in English academic writing.",
        "One body paragraph repeats the same claim instead of extending the analysis.",
      ]),
      revisionPrioritiesJson: JSON.stringify([
        "Clarify the thesis and answer the research question explicitly in the conclusion.",
        "Strengthen argumentation with examples, evidence, and clearer paragraph development.",
        "Accept or revise language-level corrections for grammar and academic style.",
      ]),
      recommendation: "major_revision",
      teacherFinalComment:
        "Teacher note: focus first on argument support and conclusion alignment, then polish the language.",
      aiTotalScore: 72.1,
      finalTotalScore: 72.1,
    },
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
