/**
 * Practice → Which pattern fits? (spec section 9): design scenarios, each with three or four patterns
 * to choose from and every option explained. docs/CONTENT-GUIDE.md section 14 lists the rules.
 *
 * Every catalog pattern is the answer at least once, and the common ones twice. The wrong options are
 * the real look-alikes, and each scenario sits in Daily Grind or a problem from the bank, agreeing
 * with the design that problem's walkthrough uses.
 */
import type { PatternScenario } from '../types';

const scenarios: PatternScenario[] = [
  {
    id: 'ride-matching-rules',
    scenario:
      'Ride sharing matches each rider with the nearest driver, but some cities want the best-rated driver within two kilometers, and an airport rule is planned. Each city’s settings choose one matching rule when the service starts, and adding a rule must not change the ride service.',
    options: [
      { pattern: 'State', why: 'The service never switches matching rules by itself as events arrive. The city’s settings pick one from outside.' },
      { pattern: 'Strategy', correct: true, why: 'Each matching rule is its own class behind one interface, chosen by the settings and handed to the service, so a new rule is a new class.' },
      { pattern: 'Command', why: 'A command is one request, run once, queued or undone. A matching rule is kept and called for every ride.' },
      { pattern: 'Template Method', why: 'A subclass of the service per rule would fix the rule when the class is chosen, so every new rule would mean a new kind of service.' },
    ],
    lessonId: 'strategy',
  },
  {
    id: 'partner-miles',
    scenario:
      'The Daily Grind app now shows points from a partner airline, whose library returns miles inside a `Map<String, Object>` and throws its own exception types. The app must keep calling `Rewards.balanceFor(customer)` and never see the partner’s names, units or errors.',
    options: [
      { pattern: 'Proxy', why: 'A proxy offers the same interface as the object it stands in for. The partner’s library has a different one.' },
      { pattern: 'Decorator', why: 'A decorator adds behavior behind an interface the wrapped object already has. The library does not have `Rewards` to begin with.' },
      { pattern: 'Adapter', correct: true, why: 'A class that implements `Rewards` and translates each call, each map of miles and each exception into the app’s own terms keeps the partner out of the code.' },
      { pattern: 'Facade', why: 'A facade puts one simple front on a large subsystem. The problem here is one class with the wrong interface, not too many classes.' },
    ],
    lessonId: 'adapter',
  },
  {
    id: 'order-ready-reactions',
    scenario:
      'When a Daily Grind barista marks an order ready, the pickup board shows the name, the app alerts the customer and the loyalty service adds a stamp. The café adds a new reaction every few months, such as a chime at the counter, and the code that marks orders ready must not change for it.',
    options: [
      { pattern: 'Command', why: 'Marking an order ready could be a command object, but that alone does not let any number of new reactions join without edits.' },
      { pattern: 'Chain of Responsibility', why: 'A chain stops at the first handler that takes the event, and every reaction here must run.' },
      { pattern: 'Observer', correct: true, why: 'The order announces "ready" to a list of subscribers behind one interface, so the chime is one new listener and the marking code never changes.' },
      { pattern: 'Mediator', why: 'A mediator coordinates objects that talk to each other through it, with rules about who hears what. These reactions never talk to each other; they only listen.' },
    ],
    lessonId: 'observer',
  },
  {
    id: 'database-query-parts',
    scenario:
      'In the in-memory database, a query names a table and may add any number of filters, an ordering, a limit and a choice of columns. Each query must be checked once before it exists, for example that it orders by a real column, and it never changes after that.',
    options: [
      { pattern: 'Factory Method', why: 'A factory method decides which class to create in one call. The hard part here is collecting many optional parts and checking them together.' },
      { pattern: 'Abstract Factory', why: 'There is no family of matching objects to keep together. It is one query with many options.' },
      { pattern: 'Prototype', why: 'Copying a stored query and changing fields would skip the one check before a query exists, and most queries are new rather than near copies.' },
      { pattern: 'Builder', correct: true, why: 'A builder collects each optional part by name, checks the whole query once at the end, and hands back an immutable `Query`.' },
    ],
    lessonId: 'builder',
  },
  {
    id: 'signal-crossing-button',
    scenario:
      'A traffic signal moves through green, yellow and walk phases, and a pedestrian’s button means something different in each: a green ends early, a yellow remembers the press, and a walk ignores it. A flashing night mode is coming, and it must not add a branch to every method.',
    options: [
      { pattern: 'State', correct: true, why: 'Each phase is an object that answers the button its own way and picks the phase that follows, so night mode is one new class.' },
      { pattern: 'Strategy', why: 'Nobody outside picks the behavior. The signal moves from phase to phase by itself as time passes and buttons are pressed.' },
      { pattern: 'Observer', why: 'Observer would tell listeners about each change. It does not decide what a press means right now.' },
      { pattern: 'Command', why: 'A press could be a command object, but that does not explain why the same press means different things in different phases.' },
    ],
    lessonId: 'state',
  },
  {
    id: 'log-line-extras',
    scenario:
      'In the logger framework, some teams want card numbers masked in every line, some want each line to start with the service’s name, and some want both, whatever format they use. Each extra must wrap any existing formatter without editing it.',
    options: [
      { pattern: 'Adapter', why: 'Nothing here has the wrong interface. Each extra keeps the formatter’s interface exactly and changes what comes out.' },
      { pattern: 'Proxy', why: 'A proxy controls access to the real object and returns what it would return. Masking and prefixes change every line.' },
      { pattern: 'Decorator', correct: true, why: 'Each extra is a formatter that wraps another formatter and changes its line, so the two stack in either order around any format.' },
      { pattern: 'Chain of Responsibility', why: 'A link in a chain may stop a request and answer alone. Each extra here always asks the formatter inside and adds its part.' },
    ],
    lessonId: 'decorator',
  },
  {
    id: 'campaign-rewards',
    scenario:
      'Every Daily Grind loyalty campaign runs the same steps in a shared parent class: find the customers who qualify, create a reward for each, and send it. A birthday campaign creates a free drink and a referral campaign creates a discount code, and the shared steps must create rewards without naming any reward class.',
    options: [
      { pattern: 'Factory Method', correct: true, why: 'The shared steps call one overridable creation method, and each campaign subclass returns its own kind of reward, so a new campaign never edits the shared steps.' },
      { pattern: 'Builder', why: 'A reward is a small object. The hard part is which class to create, not collecting many options before it exists.' },
      { pattern: 'Abstract Factory', why: 'Each campaign creates one kind of product. Abstract Factory is for families of parts that must match, such as a cup, a lid and a sleeve.' },
      { pattern: 'Prototype', why: 'Cloning a stored example pays off when objects are slow to set up. These rewards are simple, and the real question is which class each campaign makes.' },
    ],
    lessonId: 'factory-method',
  },
  {
    id: 'dice-groups',
    scenario:
      'Snake and ladder rolls one die, but house rules may roll two or three dice and add them up. The game must call `roll()` the same way whatever it holds, and a group of dice may hold other groups.',
    options: [
      { pattern: 'Decorator', why: 'A decorator wraps exactly one die and changes its result. A group holds many dice and adds up their rolls.' },
      { pattern: 'Composite', correct: true, why: 'A group of dice is itself a die: its `roll()` asks each die inside and adds the results, so one die and five dice look the same to the game.' },
      { pattern: 'Strategy', why: 'A rolling rule could be a strategy, but only a group that is itself a die lets one die and many dice share `roll()`.' },
      { pattern: 'Iterator', why: 'An iterator walks the dice from outside, one at a time. Here the group answers `roll()` itself by asking each die inside.' },
    ],
    lessonId: 'composite',
  },
  {
    id: 'move-take-backs',
    scenario:
      'Tic-tac-toe players can take back moves one at a time and put them back again, and a replay screen plays a finished game from its first move. Each move must be kept as something the game can apply again or reverse.',
    options: [
      { pattern: 'Memento', why: 'Saving the board before every move would also undo, but each move has an easy inverse, so reversible moves are lighter and also drive the replay.' },
      { pattern: 'Strategy', why: 'A strategy is a rule the game keeps and calls repeatedly. Each move here is one request to stack, reverse and replay.' },
      { pattern: 'Command', correct: true, why: 'Each move becomes an object with `execute` and `undo`, so undo and redo are two stacks and a replay runs the moves in order.' },
      { pattern: 'Observer', why: 'Observer tells listeners about each move. It cannot take a move back.' },
    ],
    lessonId: 'command',
  },
  {
    id: 'closing-reports',
    scenario:
      'Daily Grind’s closing reports all run the same steps in the same order: load the day’s sales, total them, format the body, and print a footer with the date. The sales report and the waste report differ only in how they total and format, and the order of the steps must never drift.',
    options: [
      { pattern: 'Bridge', why: 'Bridge splits two dimensions that both grow, such as reports and output formats. Here one fixed flow has two steps that differ.' },
      { pattern: 'Factory Method', why: 'A factory method is one step whose job is creating an object. These steps total and format, and nothing is created.' },
      { pattern: 'Template Method', correct: true, why: 'A final method in a base report runs the steps in order, and each report subclass fills in its own totaling and formatting.' },
      { pattern: 'Strategy', why: 'Strategy fits a step that must change at run time or by configuration. Each report’s steps are fixed by its kind, and the order must stay locked.' },
    ],
    lessonId: 'template-method',
  },
  {
    id: 'price-change-permission',
    scenario:
      'Baristas and managers use the same `Menu` interface at Daily Grind, but only managers may change prices. The permission check must sit in one place in front of the real menu, and the menu class itself must not change.',
    options: [
      { pattern: 'Adapter', why: 'Callers keep exactly the menu’s own interface, so there is nothing to translate.' },
      { pattern: 'Facade', why: 'A facade offers a new, simpler interface over many classes. Here one object keeps its interface, and only some calls get through.' },
      { pattern: 'Decorator', why: 'A decorator adds behavior and changes the answers. Here the wrapper decides whether a call reaches the real menu at all and changes nothing else.' },
      { pattern: 'Proxy', correct: true, why: 'A [[protection-proxy|protection proxy]] implements `Menu`, checks who is asking, and passes allowed calls to the real menu unchanged.' },
    ],
    lessonId: 'proxy',
  },
  {
    id: 'till-hardware-kits',
    scenario:
      'Daily Grind’s tills run on two hardware kits, and each kit has its own receipt printer, cash drawer and card reader drivers that work only with each other. The kit is chosen once when a till starts, and the till code must never mix parts from two kits.',
    options: [
      { pattern: 'Abstract Factory', correct: true, why: 'One factory per kit creates all three drivers, so the till asks one object for its parts and can never get a printer from one kit and a drawer from the other.' },
      { pattern: 'Factory Method', why: 'One factory method makes one product. The point here is three products that must come from the same kit.' },
      { pattern: 'Builder', why: 'A builder assembles one complex object step by step, not a set of separate objects that must match.' },
      { pattern: 'Prototype', why: 'Copying example drivers does not by itself stop a till from mixing parts from two kits.' },
    ],
    lessonId: 'abstract-factory',
  },
  {
    id: 'router-request-checks',
    scenario:
      'Every request to the web router passes through checks such as logging, a sign-in check and a rate check, and any check may answer at once, for example with "please sign in", and stop the request. Each route picks its own checks and their order.',
    options: [
      { pattern: 'Decorator', why: 'A decorator always passes the call on and adds its part. A check here may answer and stop the request.' },
      { pattern: 'Chain of Responsibility', correct: true, why: 'Each check is a handler that answers or passes the request to the next, so each route builds its own chain and the sender never picks a receiver.' },
      { pattern: 'Observer', why: 'Observer delivers every event to every listener. Here one check can stop the rest from running.' },
      { pattern: 'Composite', why: 'A composite sends one call to every child at once. Here a request travels one check at a time and may stop early.' },
    ],
    lessonId: 'chain-of-responsibility',
  },
  {
    id: 'seat-booking-front',
    scenario:
      'Booking movie seats means finding the show’s seat map, holding the seats, pricing them and confirming before the hold runs out. The website, the kiosk and the phone app should each call one class for all of this, never the seat maps, prices or locks behind it.',
    options: [
      { pattern: 'Facade', correct: true, why: 'One booking service gives every app a few simple methods and runs the parts in the right order behind them, so the apps never learn how the parts fit.' },
      { pattern: 'Mediator', why: 'A mediator sits between parts that talk to each other through it. Here callers want one front door, and the parts behind it never know it exists.' },
      { pattern: 'Proxy', why: 'A proxy stands in for one object with that object’s own interface. Here a new, simpler interface covers several parts.' },
      { pattern: 'Adapter', why: 'Nothing has the wrong interface. The problem is that every app would repeat the same steps.' },
    ],
    lessonId: 'facade',
  },
  {
    id: 'one-order-counter',
    scenario:
      'Daily Grind’s order numbers come from one counter shared by the register, the kiosk and the app, and a second counter would hand out the same number twice. The kiosk vendor’s software creates its own screens, so there is no startup code where one counter could be passed in.',
    options: [
      { pattern: 'Object Pool', why: 'A pool lends several instances, one caller at a time. Here everyone must share exactly one counter.' },
      { pattern: 'Singleton', correct: true, why: 'Exactly one counter must exist, and with no startup code to inject it, a thread-safe single instance, such as an enum constant, is the one way every till can reach it.' },
      { pattern: 'Flyweight', why: 'Flyweight shares many immutable objects, one per value. The counter is one object whose number changes.' },
      { pattern: 'Facade', why: 'A facade is often the one way into a subsystem, but nothing stops someone creating a second one, and a second counter is the bug.' },
    ],
    lessonId: 'singleton',
  },
  {
    id: 'event-setup-copies',
    scenario:
      'Daily Grind keeps ready-made event setups, such as a conference coffee station with its equipment list, staff rota and menu, and each takes an hour to configure from scratch. Planners start every new event from a copy of one and change a few details, and changing the copy must never touch the original.',
    options: [
      { pattern: 'Builder', why: 'A builder starts from defaults and adds each option by name. Here each event starts from a finished setup and changes only what differs.' },
      { pattern: 'Memento', why: 'A memento is a private snapshot kept to roll an object back. Each copy here is a new event that lives on its own.' },
      { pattern: 'Flyweight', why: 'Flyweight shares one immutable object among many users. Each event needs its own copy that it can change.' },
      { pattern: 'Prototype', correct: true, why: 'Each setup copies itself deeply, inside its own class, so a planner gets an independent event that shares nothing mutable with the original.' },
    ],
    lessonId: 'prototype',
  },
  {
    id: 'shared-card-readers',
    scenario:
      'Daily Grind has three handheld card readers for table service, and pairing one with the payment server takes ten seconds. Staff should take a reader for one payment and hand it back, and when all three are out, the next person waits.',
    options: [
      { pattern: 'Object Pool', correct: true, why: 'The three readers are paired once and lent out one at a time, which reuses the slow setup and caps how many are in use.' },
      { pattern: 'Singleton', why: 'A singleton is one instance that everyone uses at once. Here three readers are each used by one person at a time.' },
      { pattern: 'Flyweight', why: 'Flyweights are immutable and shared by everyone at once. A reader is busy with one payment at a time.' },
      { pattern: 'Proxy', why: 'Many pools hand out a proxy that gives the reader back when it is closed, but a proxy alone does not cap the readers or make the next person wait.' },
    ],
    lessonId: 'object-pool',
  },
  {
    id: 'messages-and-channels',
    scenario:
      'Daily Grind sends three kinds of message: order ready, receipt and reward earned. Each can go out by email, text message or app alert, both lists keep growing, and one class per pair would already mean nine classes.',
    options: [
      { pattern: 'Strategy', why: 'Strategy pulls one varying algorithm out of a class. Here two sides grow, so the whole hierarchy splits in two.' },
      { pattern: 'Bridge', correct: true, why: 'Kinds of message form one hierarchy and channels another, joined by one field, so a new message or a new channel is one class, not one per pair.' },
      { pattern: 'Adapter', why: 'An adapter fits an existing class to an interface after the fact. This split is designed in from the start.' },
      { pattern: 'Abstract Factory', why: 'Abstract Factory creates families of parts that must match. Here any message must work with any channel.' },
    ],
    lessonId: 'bridge',
  },
  {
    id: 'chess-server-pieces',
    scenario:
      'A chess server keeps thousands of games in memory, and every board holds up to 32 piece objects, each with its own copy of its color, kind and move rules. A white knight behaves the same on every square of every board, and the memory cost has been measured.',
    options: [
      { pattern: 'Flyweight', correct: true, why: 'One immutable piece per color and kind is shared by every board, and the square, which differs, is passed in, so thousands of games share twelve pieces.' },
      { pattern: 'Singleton', why: 'A singleton is one instance in total. Here there is one shared piece for each color and kind, twelve in all.' },
      { pattern: 'Prototype', why: 'Prototype would copy a piece for every square, which is exactly the memory cost to avoid.' },
      { pattern: 'Object Pool', why: 'A pool lends mutable objects to one user at a time. These pieces never change and are shared by every board at once.' },
    ],
    lessonId: 'flyweight',
  },
  {
    id: 'consumer-group-reads',
    scenario:
      'In the in-memory publish-subscribe system, each consumer group reads a topic’s messages at its own pace and can move back to replay older ones, while the topic’s log is never copied. The log is an array today and may change later, and readers must not notice.',
    options: [
      { pattern: 'Observer', why: 'Observer pushes each message to every listener as it arrives. Here each group pulls messages at its own pace and can go back.' },
      { pattern: 'Composite', why: 'Composite is a tree that answers by asking its children. The log is a flat sequence with many readers.' },
      { pattern: 'Iterator', correct: true, why: 'Each group holds its own [[cursor]] over a log it does not own, so many readers walk the same messages independently, and a replay just moves the cursor back.' },
      { pattern: 'Visitor', why: 'A visitor applies one operation to every element of a structure. Readers here only need the next message from their own place.' },
    ],
    lessonId: 'iterator',
  },
  {
    id: 'signal-corridor',
    scenario:
      'Signals along a road must stay in step: an ambulance needs a green at each signal on its route in turn, and night mode switches the whole road at once. The signals must not refer to each other, and the rules for who changes when are rewritten often.',
    options: [
      { pattern: 'Mediator', correct: true, why: 'One control center knows the road and the rules, and each signal talks only to it, so a new rule changes one class and no signal.' },
      { pattern: 'Chain of Responsibility', why: 'A chain passes one request along until a handler takes it. Here many signals must be coordinated in both directions.' },
      { pattern: 'Observer', why: 'Observer broadcasts every event to every listener, with no rules. Here one place decides which signal acts, and when.' },
      { pattern: 'Facade', why: 'A facade is a one-way front door to classes that never know it. These signals report to the hub and take its orders.' },
    ],
    lessonId: 'mediator',
  },
  {
    id: 'transaction-rollback',
    scenario:
      'A key-value store supports `begin`, `rollback` and `commit`, and transactions can nest. Before a key first changes inside a transaction, its old value must be saved, and a rollback must put every changed key back exactly as it was.',
    options: [
      { pattern: 'Command', why: 'An undo log of reversible commands would also work, but every change here sets or deletes one key, so restoring the saved values is simpler than a command class per kind of change.' },
      { pattern: 'Memento', correct: true, why: 'Each open transaction keeps the entries the store saved for it without looking inside them, and a rollback hands them back for the store to restore.' },
      { pattern: 'Prototype', why: 'Prototype copies an object to get a new working one. These saved values are kept only to go back in time.' },
    ],
    lessonId: 'memento',
  },
  {
    id: 'file-tree-reports',
    scenario:
      'In the in-memory file system, files and directories are the only kinds of node and that will not change, but new reports over the tree keep arriving: total size, a printed outline, a count of files per extension. Each report needs different code for a file and a directory, and adding one must not edit the node classes.',
    options: [
      { pattern: 'Composite', why: 'The tree is already a composite. The question is how to add operations over it without a new method on every node class.' },
      { pattern: 'Visitor', correct: true, why: 'Each report is one class with a method per node type, picked by [[double-dispatch|double dispatch]], so a new report never edits the nodes.' },
      { pattern: 'Iterator', why: 'An iterator hands out nodes one at a time and leaves the work, and the code for each node type, to the caller.' },
      { pattern: 'Strategy', why: 'A strategy is one swappable rule behind one method. Each report needs a separate method for each node type.' },
    ],
    lessonId: 'visitor',
  },
  {
    id: 'restaurant-filters',
    scenario:
      'Food delivery customers filter restaurants with any mix of rules, such as "Indian, rated 4.0 or more, delivers within 35 minutes" or "vegan or open late". Adding a rule must not add a search method for every combination, and the same rules also choose which restaurants a promotion shows.',
    options: [
      { pattern: 'Strategy', why: 'A strategy is one swappable algorithm. These are yes-or-no rules meant to be combined with and, or and not.' },
      { pattern: 'Interpreter', why: 'Interpreter reads rules typed as text into a tree. Customers tick filters instead, so plain rule objects built in code are enough.' },
      { pattern: 'Specification', correct: true, why: 'Each filter is a small object with one yes-or-no method, and `and`, `or` and `not` combine them, so one new filter class works in searches and promotions alike.' },
      { pattern: 'Chain of Responsibility', why: 'A chain stops at the first handler that answers. A filter needs every rule checked and the answers combined.' },
    ],
    lessonId: 'specification-interpreter',
  },
  {
    id: 'cell-formulas',
    scenario:
      'Spreadsheet users type formulas such as `=A1 + B2 * 3` into cells, and each formula is read once, then worked out many times as the sheet changes. The formula language has numbers, cell references and four operators, and one more operator may come later.',
    options: [
      { pattern: 'Composite', why: 'The formula tree is a composite, but Composite alone has no grammar for reading the text and no meaning for each node.' },
      { pattern: 'Specification', why: 'Specification builds yes-or-no rule objects in code. These rules arrive as text and produce numbers.' },
      { pattern: 'Visitor', why: 'A visitor could later add operations, such as printing, over the formula tree. The need here is reading text into a tree that can work itself out.' },
      { pattern: 'Interpreter', correct: true, why: 'Each grammar rule is a class, so a formula is parsed once into a tree of expressions that evaluates itself, and a new operator is one more rule.' },
    ],
    lessonId: 'specification-interpreter',
  },
  {
    id: 'no-offer-today',
    scenario:
      'In the shopping cart, some days have no offer running, and every caller checks the checkout’s discount for null before asking it for the savings. The no-offer case should live in one place and simply save nothing.',
    options: [
      { pattern: 'Null Object', correct: true, why: 'A real discount that saves nothing, such as `Discount.NONE`, takes the place of null, so no caller needs a check.' },
      { pattern: 'Strategy', why: 'Each offer is already a strategy. The question is what stands in when there is no offer at all.' },
      { pattern: 'Proxy', why: 'A proxy stands in front of a real object and forwards to it. Here there is no real object to forward to.' },
      { pattern: 'Singleton', why: 'The do-nothing discount can be shared as one instance, but Singleton is about guaranteeing one instance, not about standing in for absence.' },
    ],
    lessonId: 'null-object-optional',
  },
  {
    id: 'expense-split-methods',
    scenario:
      'In Splitwise, an expense can be split equally, by exact amounts or by percentages, and the person adding it picks the method each time. Each method checks its own input, such as percentages that add up to 100, and a split by shares is coming next.',
    options: [
      { pattern: 'Specification', why: 'A specification answers yes or no about one object. A split method works out amounts for everyone in the expense.' },
      { pattern: 'State', why: 'An expense never moves from one split method to another by itself. The person adding it picks one.' },
      { pattern: 'Strategy', correct: true, why: 'Each split is one interchangeable algorithm with its own checks, passed in with the expense, so a split by shares is one new class.' },
      { pattern: 'Template Method', why: 'It would fix each split in a subclass, chosen when the code is written. Here the caller picks a method for every expense at run time.' },
    ],
    lessonId: 'strategy',
  },
  {
    id: 'text-provider-client',
    scenario:
      'The notification service’s new text-message provider offers `sendText(phone, body)`, which returns a numeric status code, while the service sends everything through `Channel.send(message)`, which throws on failure. The provider’s class cannot be changed, and a second provider with different methods is coming.',
    options: [
      { pattern: 'Facade', why: 'A facade puts a new, simpler interface over many classes. Here one class must fit an interface that already exists.' },
      { pattern: 'Adapter', correct: true, why: 'A `Channel` that holds the provider’s client and translates each call, status code and failure is exactly an adapter, and the second provider gets one of its own.' },
      { pattern: 'Decorator', why: 'A decorator keeps the interface of what it wraps and adds behavior. Here the interfaces differ.' },
      { pattern: 'Bridge', why: 'Bridge is designed up front so two sides can vary separately. This class already exists and has to be fitted afterwards.' },
    ],
    lessonId: 'adapter',
  },
  {
    id: 'auction-bid-news',
    scenario:
      'When a new high bid lands in an online auction, the outbid bidder gets a message, everyone watching the lot sees the new price, and the seller’s dashboard refreshes. Bidders start and stop watching lots at any time, and the auction must not depend on what each watcher does with the news.',
    options: [
      { pattern: 'Mediator', why: 'A mediator sits between objects that talk through it in both directions and decides who hears what. Here one auction simply tells whoever signed up.' },
      { pattern: 'Observer', correct: true, why: 'The auction keeps a list of listeners behind one interface and tells each about every new bid, so watchers join and leave without the auction knowing what they do.' },
      { pattern: 'Chain of Responsibility', why: 'A chain hands a request along until one handler takes it, but every watcher must hear about every bid.' },
      { pattern: 'Strategy', why: 'A strategy is one rule the auction calls for an answer, such as how much a bid must beat the highest by. Any number of listeners reacting to a change is a different job.' },
    ],
    lessonId: 'observer',
  },
  {
    id: 'board-layout-checks',
    scenario:
      'A Snake and ladder board takes a size and any number of snakes and ladders, and no two of them may start on the same square. The game must only ever see a board whose whole layout has been checked, and the board never changes during play.',
    options: [
      { pattern: 'Builder', correct: true, why: 'A builder collects the snakes and ladders one call at a time, checks the whole layout once, and hands back an immutable board.' },
      { pattern: 'Abstract Factory', why: 'Abstract Factory hands out several finished objects that belong together. Here one complex object is put together piece by piece.' },
      { pattern: 'Factory Method', why: 'A factory method picks which class to create. The board’s class never varies; its layout does.' },
      { pattern: 'Prototype', why: 'Copying a ready-made board helps when boards repeat. Each layout here is new and must be checked as a whole.' },
    ],
    lessonId: 'builder',
  },
  {
    id: 'elevator-car-modes',
    scenario:
      'On each tick, an elevator car does something different when it is idle, moving up, moving down or holding its doors open, and maintenance and emergency modes are coming next. Each mode should decide what a tick does and which mode follows, so `step()` never switches on the mode.',
    options: [
      { pattern: 'Strategy', why: 'The elevator problem does use a strategy to pick the next floor, but that rule is chosen from outside. A car’s mode changes by itself, tick by tick.' },
      { pattern: 'Command', why: 'A tick could be wrapped as a command, but that does not explain why the same tick does different things in different modes.' },
      { pattern: 'Template Method', why: 'Template Method fixes the varying steps when the class is chosen. A car moves between modes while it runs.' },
      { pattern: 'State', correct: true, why: 'Each mode is its own object that handles a tick and names the next mode, so maintenance and emergency are two new classes and `step()` stays one line.' },
    ],
    lessonId: 'state',
  },
  {
    id: 'capped-fines',
    scenario:
      'The library’s late-fine rules differ by item, such as per day for books and per hour for laptops, and the board now wants a $20 cap that works with any rule, including ones written later. Some branches also halve fines for students, with or without the cap.',
    options: [
      { pattern: 'Strategy', why: 'Each fine rule is already a strategy, but a cap must sit around any of them. A new strategy for every mix of rule and extra would multiply.' },
      { pattern: 'Decorator', correct: true, why: 'The cap and the student discount are each a fine rule that wraps another and adjusts its answer, so they stack on any rule, even future ones.' },
      { pattern: 'Proxy', why: 'A proxy returns what the real rule would return. The cap and the discount exist to change that answer.' },
      { pattern: 'Composite', why: 'A composite holds many children and combines their answers. Each extra here wraps exactly one rule.' },
    ],
    lessonId: 'decorator',
  },
  {
    id: 'limiter-per-policy',
    scenario:
      'In the rate limiter, each policy, such as a [[token-bucket|token bucket]] of 10 or a window of 100 calls a minute, needs a fresh limiter for every new client, made with that policy’s numbers. The limiter service creates one the first time a client calls, and it must never name a limiter class, because new policies keep arriving.',
    options: [
      { pattern: 'Factory Method', correct: true, why: 'Each policy implements one creation method, such as `newLimiter`, and decides which class to return, so the service calls it without knowing what it gets back.' },
      { pattern: 'Builder', why: 'A limiter has a few numbers fixed by its policy, so there are no optional parts to collect and check step by step.' },
      { pattern: 'Abstract Factory', why: 'A policy makes one product, a limiter. There is no family of matching parts that must come out together.' },
      { pattern: 'Prototype', why: 'Copying a stored limiter would also work, but each policy already knows its numbers, so asking it for a fresh limiter is simpler than keeping clean copies to clone.' },
    ],
    lessonId: 'factory-method',
  },
  {
    id: 'combined-discounts',
    scenario:
      'In the shopping cart, a campaign can stack several coupon rules or give only the best of several, and a stack may sit inside a best-of. Checkout must still hold one discount rule and ask it for the savings, however the rules are combined.',
    options: [
      { pattern: 'Strategy', why: 'Each coupon rule is a strategy, but a single strategy cannot hold other rules, and combining them is the part this asks for.' },
      { pattern: 'Chain of Responsibility', why: 'A chain stops at the first rule that answers. In a stack, every rule counts.' },
      { pattern: 'Decorator', why: 'A decorator wraps exactly one rule. A stack or a best-of holds many rules and combines their answers.' },
      { pattern: 'Composite', correct: true, why: 'A stack and a best-of are each a discount made of discounts, so campaigns nest to any depth and checkout still sees one rule.' },
    ],
    lessonId: 'composite',
  },
  {
    id: 'scheduled-jobs',
    scenario:
      'The task scheduler takes jobs such as "email the daily report at 06:00" and "retry this payment in five minutes", keeps them in a queue by run time, and runs each on a worker thread when it is due. It must retry or cancel any job without knowing what the job does.',
    options: [
      { pattern: 'Command', correct: true, why: 'Each job is a request turned into an object with one `run()` method, so the scheduler can queue it, run it later on any thread, retry it or cancel it.' },
      { pattern: 'Strategy', why: 'A strategy is a rule the scheduler would keep and call over and over. Each job is one request, queued and run when due.' },
      { pattern: 'Observer', why: 'Observer tells listeners about a change. Nothing here reacts to a change; the work waits its turn.' },
      { pattern: 'State', why: 'A job does pass through stages, such as waiting and done, but the need here is turning work into objects that can wait in a queue.' },
    ],
    lessonId: 'command',
  },
  {
    id: 'piece-move-walk',
    scenario:
      'In chess, rooks, bishops, queens, kings and knights all find their moves the same way: walk from their square in each of their directions until the edge, another piece or their step limit stops them. Each piece should name only its directions and its step limit, and no piece may change the walk itself.',
    options: [
      { pattern: 'Strategy', why: 'Strategy suits a rule that is swapped at run time. A piece’s directions are fixed by its kind, and the walk itself must never vary.' },
      { pattern: 'Template Method', correct: true, why: 'The walk is written once as a final method in a base class, and each piece fills in two steps: its directions and its step limit.' },
      { pattern: 'Factory Method', why: 'Nothing here creates objects. The steps that vary return directions and a number.' },
      { pattern: 'Visitor', why: 'A visitor adds new operations over fixed types from outside. Here one shared operation has two blanks that each piece fills in.' },
    ],
    lessonId: 'template-method',
  },
  {
    id: 'pooled-connection-close',
    scenario:
      'Code that borrows a connection from the connection pool uses it, then calls `close()` as it would on any connection. That `close()` must give the connection back to the pool instead of really closing it, and callers must not be able to tell the difference.',
    options: [
      { pattern: 'Decorator', why: 'A decorator adds behavior that clients choose to stack. Here the wrapper controls what really happens to one real connection, behind its exact interface.' },
      { pattern: 'Adapter', why: 'An adapter changes the interface to fit. The stand-in keeps exactly the interface of a real connection.' },
      { pattern: 'Proxy', correct: true, why: 'The pooled connection has the real connection’s interface and controls how calls reach it, turning `close()` into "give back" and refusing use after that.' },
      { pattern: 'Facade', why: 'A facade puts a new, simpler interface over many classes. This is one object standing in for another with the same interface.' },
    ],
    lessonId: 'proxy',
  },
  {
    id: 'screen-looks',
    scenario:
      'Daily Grind’s menu screens come in a light look for the counter and a high-contrast look for the drive-through, and each look has its own buttons, price labels and banners that only work together. Each station picks its look once, and screen code must create its widgets without naming a look.',
    options: [
      { pattern: 'Bridge', why: 'Bridge splits a class that varies in two independent ways. The need here is creating sets of widgets that must match.' },
      { pattern: 'Builder', why: 'A builder puts one complex object together step by step. Here several separate widgets must come from the same look.' },
      { pattern: 'Abstract Factory', correct: true, why: 'Each look is a factory with one creation method per widget, so screen code asks its station’s factory and can never mix a light button with a high-contrast banner.' },
      { pattern: 'Factory Method', why: 'A single factory method creates one kind of product. Keeping three kinds of widget in a matching set needs one object that creates them all.' },
    ],
    lessonId: 'abstract-factory',
  },
  {
    id: 'note-trays',
    scenario:
      'An automated teller machine pays out an amount with as many $50 notes as it can, then $20 notes, then $10 notes, and a $100 tray may be added later. Each tray should take its share and pass the rest on, so no class loops over note sizes or switches on them.',
    options: [
      { pattern: 'Composite', why: 'A composite sends one call to every child at once. Here the remainder moves from one tray to the next, largest note first.' },
      { pattern: 'Strategy', why: 'A strategy would be one rule for the whole amount. Here each tray handles its own share and hands on the rest.' },
      { pattern: 'Chain of Responsibility', correct: true, why: 'Each tray is a link that takes what it can and passes the rest to the next, so a $100 tray is one new link at the front.' },
      { pattern: 'Decorator', why: 'A decorator wraps one core object and always adds to its answer. A tray here may finish the amount and stop the rest.' },
    ],
    lessonId: 'chain-of-responsibility',
  },
  {
    id: 'place-food-order',
    scenario:
      'Placing a food delivery order touches the restaurant catalog, the order records, the courier dispatcher and the customer alerts, in an order that matters. Three apps place orders, and none of them should learn how those parts fit together, so the parts can change without touching the apps.',
    options: [
      { pattern: 'Adapter', why: 'An adapter fits one existing class to an interface callers already expect. Here a new, simpler interface goes in front of several parts.' },
      { pattern: 'Command', why: 'A command turns a request into an object to queue, log or undo. The need here is one simple way in for the whole flow.' },
      { pattern: 'Mediator', why: 'A mediator is a hub that the parts know and talk through. These parts never talk back; the apps just need a front door.' },
      { pattern: 'Facade', correct: true, why: 'One delivery service gives every app a small set of methods and drives the catalog, orders, dispatcher and alerts behind them in the right order.' },
    ],
    lessonId: 'facade',
  },
];

export default scenarios;
