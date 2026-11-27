/**
 * The 12-question Java placement quiz from onboarding (spec section 4). Each question checks one
 * Module 1 lesson; answering it correctly marks that lesson "known" (it stays open for review).
 * Lessons 1.2 (encapsulation) and 1.14 (packages) have no question on purpose: encapsulation is
 * where design starts, and 1.14 sets up the project layout used in interviews, so every plan keeps
 * them.
 */
import type { Question } from './types';

export type PlacementQuestion = { lessonId: string; question: Question };

export const placementQuiz: PlacementQuestion[] = [
  {
    lessonId: 'classes-objects',
    question: {
      kind: 'single',
      id: 'placement-static',
      prompt: 'A `Cafe` class has `private static int cupsSold;` and `private int tablesFree;`. Two `Cafe` objects each sell one cup. What is true?',
      options: [
        { text: '`cupsSold` is 2, shared by both objects', correct: true, why: 'A static field belongs to the class, so there is one `cupsSold` for every `Cafe` object.' },
        { text: 'Each object has its own `cupsSold` of 1', correct: false, why: 'That is how `tablesFree` works: an instance field gives each object its own copy.' },
        { text: '`cupsSold` stays 0, because static fields cannot change', correct: false, why: 'Static fields can change. `final` is what stops a field from changing.' },
        { text: 'It does not compile: objects cannot touch static fields', correct: false, why: 'Instance methods can read and write static fields; static methods are the ones that cannot see instance fields.' },
      ],
    },
  },
  {
    lessonId: 'references-aliasing',
    question: {
      kind: 'predictOutput',
      id: 'placement-aliasing',
      prompt: 'What does this print?',
      snippetId: 'placement-aliasing',
      distractors: ['1\ntrue', '1\nfalse', '2\nfalse'],
      distractorWhy: [
        '`copy = order` copies the reference, not the list, so adding through `copy` changes the one list both names point at.',
        'There is only one list here, so it holds both items, and `==` compares the two references to it.',
        'Both variables refer to the same list object, so `order == copy` is true.',
      ],
      why: 'Both variables point at one list: adding through either name changes it, and `==` sees the same object.',
    },
  },
  {
    lessonId: 'equals-hashcode',
    question: {
      kind: 'single',
      id: 'placement-hashcode',
      prompt: 'You override `equals` in a `Point` class but not `hashCode`. What breaks?',
      options: [
        { text: 'A `HashSet` or `HashMap` may not find a point that is equal to one it holds', correct: true, why: 'Hash collections look in the bucket chosen by `hashCode` first, and equal points can get different hash codes.' },
        { text: '`equals` stops working', correct: false, why: '`equals` works fine on its own; the contract between the two methods is what breaks.' },
        { text: 'The class no longer compiles', correct: false, why: 'Java compiles it; the bug only shows up when hash-based collections use the class.' },
        { text: 'Nothing: `hashCode` is only used when printing', correct: false, why: 'Printing uses `toString`. `hashCode` decides where an object goes in a hash table.' },
      ],
    },
  },
  {
    lessonId: 'immutability-records',
    question: {
      kind: 'predictOutput',
      id: 'placement-records',
      prompt: '`Money` is a record. What does this print?',
      snippetId: 'placement-records',
      distractors: ['2\nfalse', '2\ntrue', '1\nfalse'],
      distractorWhy: [
        'A record compares its components, so two records with the same values are equal and share a hash code.',
        'Equal records also have equal hash codes, so the set keeps only one of them.',
        'The set kept one price because the two are equal, so `equals` must say true as well.',
      ],
      why: 'Records generate `equals` and `hashCode` from their components, so equal values count once in a set.',
    },
  },
  {
    lessonId: 'inheritance-polymorphism',
    question: {
      kind: 'predictOutput',
      id: 'placement-dispatch',
      prompt: '`label` is overloaded and `describe` is overridden. What does this print?',
      snippetId: 'placement-dispatch',
      distractors: ['just latte', 'any drink', 'just drink'],
      distractorWhy: [
        'Overloads are picked at compile time from the declared type, and `drink` is declared as `Drink`, so `label(Drink)` runs.',
        'Overrides are picked at run time from the object, and the object is a `Latte`, so `Latte.describe` runs.',
        'Both choices go the other way: the declared type picks the overload, and the object picks the override.',
      ],
      why: 'The declared type `Drink` picks `label(Drink)` at compile time; the `Latte` object picks its own `describe` at run time.',
    },
  },
  {
    lessonId: 'abstract-vs-interface',
    question: {
      kind: 'single',
      id: 'placement-abstract',
      prompt: 'When is an abstract class a better fit than an interface?',
      options: [
        { text: 'When the subclasses share fields and some code, and form one family', correct: true, why: 'An abstract class can hold state and constructors; an interface cannot hold instance fields.' },
        { text: 'When a class needs to take on several roles at once', correct: false, why: 'A class can implement many interfaces but extend only one class, so roles suit interfaces.' },
        { text: 'When you want no implementation at all', correct: false, why: 'A pure contract with no shared code is exactly what an interface is for.' },
        { text: 'Never: default methods made abstract classes obsolete', correct: false, why: 'Default methods add behavior to interfaces, but they still cannot hold instance state.' },
      ],
    },
  },
  {
    lessonId: 'enums-with-behavior',
    question: {
      kind: 'single',
      id: 'placement-enum',
      prompt: 'Each `OrderStatus` must know which statuses may follow it. Where does that rule live best?',
      options: [
        { text: 'In the enum itself: each constant declares the statuses that can come next', correct: true, why: 'The rule sits next to the data it is about, and a new status cannot be added without stating its moves.' },
        { text: 'In a `switch` repeated in every service that changes an order', correct: false, why: 'Copies of the rule drift apart, and each one must be found and edited when a status is added.' },
        { text: 'In a map from status names to strings, kept in a utility class', correct: false, why: 'Strings lose type safety: a typo compiles, and nothing ties the map to the enum.' },
        { text: 'Nowhere: callers should know the allowed moves', correct: false, why: 'Then every caller must know the rule, and one that forgets it can corrupt an order.' },
      ],
    },
  },
  {
    lessonId: 'generics',
    question: {
      kind: 'single',
      id: 'placement-wildcards',
      prompt: 'A method copies every item from `src` into `dst`. Which signature accepts the most callers safely?',
      options: [
        {
          text: '`<T> void copy(List<? extends T> src, List<? super T> dst)`',
          correct: true,
          why: 'The source only produces items (`extends`) and the destination only consumes them (`super`), so related list types fit.',
        },
        { text: '`<T> void copy(List<T> src, List<T> dst)`', correct: false, why: 'Both lists must have exactly the same type, so copying a `List<Integer>` into a `List<Number>` fails.' },
        { text: '`void copy(List<Object> src, List<Object> dst)`', correct: false, why: 'A `List<String>` is not a `List<Object>`, so almost nothing can call this.' },
        { text: '`<T> void copy(List<? super T> src, List<? extends T> dst)`', correct: false, why: 'This is backwards: you cannot add to a `? extends` list, and reading from `? super` gives only `Object`.' },
      ],
    },
  },
  {
    lessonId: 'collections',
    question: {
      kind: 'single',
      id: 'placement-collections',
      prompt: 'A leaderboard must always list players by score, highest first, and take new scores quickly. What fits best?',
      options: [
        { text: 'A `TreeMap` or a `PriorityQueue` ordered by score', correct: true, why: 'Both keep entries ordered as they are added, at a cost of O(log n) per insert.' },
        { text: 'An `ArrayList` sorted after every insert', correct: false, why: 'Sorting on every insert costs O(n log n) each time, where a sorted structure costs O(log n).' },
        { text: 'A `HashMap` from player to score', correct: false, why: 'A `HashMap` keeps no order, so listing by score means sorting every time.' },
        { text: 'A `HashSet` of players', correct: false, why: 'A set has no order and no score to sort by.' },
      ],
    },
  },
  {
    lessonId: 'exceptions',
    question: {
      kind: 'single',
      id: 'placement-exceptions',
      prompt: 'A withdrawal is refused because the balance is too low. How should `Account.withdraw` usually report it?',
      options: [
        { text: 'Throw a specific exception, such as `InsufficientFundsException`', correct: true, why: 'The caller cannot miss it, and the name says exactly what went wrong.' },
        { text: 'Return -1', correct: false, why: 'A magic return value is easy to ignore, and the account silently keeps going.' },
        { text: 'Print an error and carry on', correct: false, why: 'The caller never learns the withdrawal failed, so it may hand out money anyway.' },
        { text: 'Catch the problem inside `withdraw` and do nothing', correct: false, why: 'Swallowing the failure hides it from everyone who could handle it.' },
      ],
    },
  },
  {
    lessonId: 'lambdas-streams',
    question: {
      kind: 'single',
      id: 'placement-functional',
      prompt: 'Which functional interface fits a rule that takes an `Order` and answers yes or no?',
      options: [
        { text: '`Predicate<Order>`', correct: true, why: 'A `Predicate` takes one value and returns a boolean, which is what a yes-or-no rule is.' },
        { text: '`Supplier<Order>`', correct: false, why: 'A `Supplier` takes nothing and produces a value.' },
        { text: '`Consumer<Order>`', correct: false, why: 'A `Consumer` takes a value and returns nothing.' },
        { text: '`Function<Order, Order>`', correct: false, why: 'A `Function` turns one value into another; the rule needs a boolean back.' },
      ],
    },
  },
  {
    lessonId: 'sealed-pattern-matching',
    question: {
      kind: 'single',
      id: 'placement-sealed',
      prompt: '`sealed interface PaymentResult permits Paid, Declined {}`. What does `sealed` buy you?',
      options: [
        {
          text: 'The compiler knows every subtype, so a pattern-matching `switch` (Java 21) can be checked for covering them all',
          correct: true,
          why: 'Only the permitted types can implement the interface, so a missing case becomes a compile error instead of a bug.',
        },
        { text: 'Faster method calls at run time', correct: false, why: '`sealed` is about which types may exist, not about speed.' },
        { text: 'It hides the interface from other packages', correct: false, why: 'Access modifiers control visibility; `sealed` controls who may implement it.' },
        { text: 'It makes `Paid` and `Declined` immutable', correct: false, why: 'Immutability comes from final fields or records, not from `sealed`.' },
      ],
    },
  },
];
