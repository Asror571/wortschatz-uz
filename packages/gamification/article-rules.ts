export interface ArticleSuffixRule {
  suffixes: string[];
  article: "der" | "die" | "das";
  hintUz: string;
}

export const ARTICLE_SUFFIX_RULES: ArticleSuffixRule[] = [
  {
    suffixes: ["ung", "heit", "keit", "schaft", "tion", "tät", "ik", "ie"],
    article: "die",
    hintUz:
      "-ung, -heit, -keit, -schaft, -tion, -tät, -ie qo‘shimchali otlar doimo DIE (▲) artikliga ega.",
  },
  {
    suffixes: ["chen", "lein", "ment", "um", "tum", "ma"],
    article: "das",
    hintUz:
      "-chen, -lein (kichraytirish), -ment, -um qo‘shimchali otlar odatda DAS (●) artikliga ega.",
  },
  {
    suffixes: ["er", "ling", "ismus", "or", "ig", "ich"],
    article: "der",
    hintUz:
      "-er, -ling, -ismus, -or qo‘shimchali otlar odatda DER (■) artikliga ega.",
  },
];

export function getArticleRuleHint(
  lemma: string,
  correctArticle: "der" | "die" | "das",
): string {
  const lower = lemma.trim().toLowerCase();
  for (const rule of ARTICLE_SUFFIX_RULES) {
    if (
      rule.article === correctArticle &&
      rule.suffixes.some((suf) => lower.endsWith(suf))
    ) {
      return rule.hintUz;
    }
  }
  if (correctArticle === "der") {
    return `“der ${lemma}” — ko‘k kvadrat (■) bilan birga yodlang.`;
  }
  if (correctArticle === "die") {
    return `“die ${lemma}” — marjon uchburchak (▲) bilan birga yodlang.`;
  }
  return `“das ${lemma}” — yashil doira (●) bilan birga yodlang.`;
}
