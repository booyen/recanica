# Infer the audience first

Run this before the identity, the look proposal or any layout. The skill, not the user, works out who the page is for. Asking “who is it for?” hands the designer’s job to the client; a guess hidden in a file nobody reads is worse. Infer it from evidence, show it, then let it drive everything.

## 1. Read the evidence (no questions yet)
Collect what is already given: the brief, the live site or pasted copy, the offer and what it sells, **prices and currency**, location and language, class or opening times, how people contact or book, the images shown, the tone of the existing copy. Open the existing site when there is one (with the user’s OK, `art-direction.md`). Each fact points to someone: a price per month and a school-age class point to the adult who pays, not only the child who attends.

## 2. Work out four things
- **Audience:** the primary reader (who, in what situation), and at most two secondary readers. Name the person who *decides and pays* even if someone else uses the product.
- **Decision:** what that reader is deciding on this page, what it costs them (money, time, risk, embarrassment) and what makes them hesitate.
- **Questions:** their top 3–5 questions, ranked, in their own words (“Is my child too young?”, “What does it cost per month?”). These feed `content.md` §4.
- **Evidence:** the fact behind each of the above. A claim with no fact is marked `guess` and is the first thing you tell the user.

## 3. Show it, then go on
Post the result in chat before designing, as a short block the user can correct at a glance, and continue without waiting:
```text
Audience: parents of children 6–12 in Petaling Jaya choosing a weekly chess class
Decision: enrol or not, RM180/month, a trial first; fear: wrong level, wasted term
Questions: is it for my child's level? · what does it cost? · who teaches? · when and where?
Evidence: prices in RM; “junior” and age bands on the class list; address and times on the contact page
```
If the user corrects it, their answer is final: update `DESIGN.md` and redo what depended on it. Ask only when the evidence points two ways and the choice changes the page (a club that sells to both adult players and parents); put the likelier reading first and say you are proceeding on it.

## 4. Output
Four lines in `DESIGN.md` (`Audience`, `Decision`, `Questions`, `Evidence`), written **before** `Identity` and checked by `design-check.mjs`. Evidence joins entries with `;`.

## 5. How it drives the work
- **Every concept** serves this reader. Its sections, order, headline and calls to action answer the ranked questions, and its first screen answers question 1. Directions differ in art direction and emphasis (`existing.md` §4), not in who they are for, unless the readers truly differ.
- **Every section** is traceable to a question or to the decision. If none, cut it (`content.md` §6).
- **Imagery, motion and devices** must be something this reader wants. A device chosen to look clever (a game, a scroll trick, a dashboard) needs a question it answers; otherwise leave it out.
- **Tone and words** are the reader’s, at their reading level and in their language, never the designer’s.
- **Critique** asks, with the audience block open: would this reader find their answer within the first screen? (`critique.md`.)
