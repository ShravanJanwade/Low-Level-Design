import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('packages-reorganize');

export const packagesReorganizeExercise: Exercise = {
  id: 'packages-reorganize',
  kind: 'refactor',
  title: 'Reorganize a one-file solution into packages',
  minutes: 15,
  openFirst: 'dailygrind/cafe/Main.java',
  lessonId: 'packages',
  brief: `The whole café app sits in one file, \`Main.java\`. Split it into the standard layout, one class per file:

- \`dailygrind/cafe/model/Order.java\`
- \`dailygrind/cafe/repository/OrderRepository.java\` and \`InMemoryOrderRepository.java\`
- \`dailygrind/cafe/strategy/PricingStrategy.java\` and \`LoyaltyPricing.java\`
- \`dailygrind/cafe/service/OrderService.java\`
- \`dailygrind/cafe/exception/OrderNotFoundException.java\`
- \`Main\` and \`CafeApp\` stay in \`dailygrind.cafe\`, each in its own file.

Each moved file needs the right \`package\` line and \`import\` lines, and anything another package uses must become \`public\`: classes, constructors and methods. Don't change what the code does. The behavior tests pass now and must keep passing.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.cafe.Main',
  hints: [
    'Move one class at a time, starting with `Order`, the class that depends on nothing. Run the tests after each move; the compiler errors tell you which imports and `public` modifiers are missing.',
    'A class moved to another package needs `public` on the class and on everything others call: `public record Order(...)` with a `public Order { ... }` compact constructor, and `public` on the `OrderService` constructor, `place` and `find`.',
    'Add imports where classes meet: `OrderService` imports `dailygrind.cafe.model.Order`, `dailygrind.cafe.repository.OrderRepository`, `dailygrind.cafe.strategy.PricingStrategy` and `dailygrind.cafe.exception.OrderNotFoundException`. `CafeApp` can stay package-private, because only code in `dailygrind.cafe` calls it.',
  ],
  solutionNotes: `Nothing about the behavior changed: the same classes, the same methods, the same tests passing. What changed is where things live and who can see them.

Each class now has its own file in a package named for its job, and every arrow points toward the model: \`Order\` imports nothing from the app, while \`OrderService\` imports from every layer below it. The \`public\` modifiers mark exactly what crosses a package boundary, and \`CafeApp\` stays package-private because only \`Main\` and the tests in \`dailygrind.cafe\` use it. The design checks confirm each class's package, that every top-level class has its own file, and that the model depends on no other package.`,
  testLessons: {
    'dailygrind.cafe.CafeTest': 'packages',
    'dailygrind.cafe.CafeHiddenTest': 'packages',
    'dailygrind.cafe.PackageLayoutTest': 'packages',
  },
};

export default packagesReorganizeExercise;
