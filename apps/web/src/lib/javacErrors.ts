/**
 * Plain-English help for the most common javac errors, keyed by javac's diagnostic code. The raw
 * message always stays visible; this adds what it means and the usual fix.
 */
export type JavacHelp = { title: string; meaning: string; fix: string };

const HELP: Record<string, JavacHelp> = {
  'compiler.err.cant.resolve': {
    title: 'cannot find symbol',
    meaning: "Java doesn't know this name at this point in the code.",
    fix: 'Check spelling and capitalization, declare the variable before using it, or add the missing import.',
  },
  'compiler.err.prob.found.req': {
    title: 'incompatible types',
    meaning: "The value's type doesn't fit where you put it.",
    fix: 'Change the variable or return type, convert the value, or return what the method promises.',
  },
  'compiler.err.missing.ret.stmt': {
    title: 'missing return statement',
    meaning: 'At least one path through the method ends without returning a value.',
    fix: 'Return a value on every path, or throw an exception where no value makes sense.',
  },
  'compiler.err.unreported.exception.need.to.catch.or.throw': {
    title: 'unreported exception',
    meaning: 'You call something that can throw a checked exception, and you neither catch it nor declare it.',
    fix: 'Wrap the call in try/catch, or add throws to your method signature.',
  },
  'compiler.err.non-static.cant.be.ref': {
    title: 'non-static member used from a static context',
    meaning: "A static method such as main has no object, so it can't use instance fields or methods directly.",
    fix: 'Create an object and call the method on it, or make the member static if it belongs to the class itself.',
  },
  'compiler.err.already.defined': {
    title: 'already defined',
    meaning: 'Two declarations share one name in the same scope.',
    fix: 'Rename one of them, or reuse the existing variable instead of declaring it again.',
  },
  'compiler.err.var.might.not.have.been.initialized': {
    title: 'variable might not have been initialized',
    meaning: "Java can't prove the variable has a value before you read it.",
    fix: 'Give it a value where you declare it, or assign it on every path before using it.',
  },
  'compiler.err.expected': {
    title: 'something expected',
    meaning: 'The parser expected a symbol here, most often a semicolon, a parenthesis or a brace.',
    fix: 'Look at the end of the previous line for a missing ; or an unbalanced bracket.',
  },
  'compiler.err.illegal.start.of.expr': {
    title: 'illegal start of expression',
    meaning: 'Something sits where Java expected an expression, usually because a bracket above is missing.',
    fix: 'Check that the braces and parentheses above this line are balanced.',
  },
  'compiler.err.illegal.start.of.type': {
    title: 'illegal start of type',
    meaning: 'A statement appears where only declarations are allowed, such as directly inside a class body.',
    fix: 'Move the statement into a method or constructor, or check for a missing brace.',
  },
  'compiler.err.premature.eof': {
    title: 'reached end of file while parsing',
    meaning: 'A brace was opened and never closed.',
    fix: 'Add the missing closing brace. Bracket matching in the editor shows which one.',
  },
  'compiler.err.does.not.override.abstract': {
    title: 'does not override an abstract method',
    meaning: 'The class implements an interface or extends an abstract class but is missing one of its methods.',
    fix: 'Implement the missing method with the exact same signature, or make the class abstract.',
  },
  'compiler.err.method.does.not.override.superclass': {
    title: 'method does not override a supertype method',
    meaning: '@Override is on a method whose signature matches nothing in the parent type.',
    fix: "Make the name and parameter types match the parent's method exactly, for example equals(Object).",
  },
  'compiler.err.cant.apply.symbol': {
    title: 'method cannot be applied to given types',
    meaning: "The arguments don't match the method's parameters.",
    fix: 'Check the number, order and types of the arguments against the method signature.',
  },
  'compiler.err.cant.apply.symbols': {
    title: 'no suitable method found',
    meaning: 'None of the overloads with this name accept these arguments.',
    fix: 'Compare your arguments with each overload, or convert an argument to the expected type.',
  },
  'compiler.err.report.access': {
    title: 'private access',
    meaning: "You're using a member that is private to another class.",
    fix: "Call one of that class's public methods instead, or move the behavior into the class that owns the data.",
  },
  'compiler.err.class.public.should.be.in.file': {
    title: 'public class in the wrong file',
    meaning: 'A public class must live in a file with exactly the same name.',
    fix: 'Rename the file or the class so they match, including capitalization.',
  },
  'compiler.err.duplicate.class': {
    title: 'duplicate class',
    meaning: 'Two files declare the same class in the same package.',
    fix: 'Delete or rename one of them.',
  },
  'compiler.err.cant.deref': {
    title: 'cannot be dereferenced',
    meaning: 'You called a method on a primitive such as int, long or boolean.',
    fix: 'Use a static helper such as Integer.toString(x) or Long.compare(a, b), or a wrapper type.',
  },
  'compiler.err.incomparable.types': {
    title: 'incomparable types',
    meaning: 'You compared two types with == that can never refer to the same object.',
    fix: 'Compare values of matching types, and use equals for objects.',
  },
  'compiler.err.operator.cant.be.applied': {
    title: 'bad operand type',
    meaning: "The operator doesn't work on this type.",
    fix: 'Convert the value first, or use a method instead of the operator.',
  },
  'compiler.err.operator.cant.be.applied.1': {
    title: 'bad operand types for a binary operator',
    meaning: "The operator doesn't work on these two types, such as && on ints or < on objects.",
    fix: 'Convert the values, or compare objects with equals or compareTo.',
  },
  'compiler.err.unreachable.stmt': {
    title: 'unreachable statement',
    meaning: 'Code after a return, throw, break or endless loop can never run.',
    fix: 'Remove it, or move it before the jump.',
  },
  'compiler.err.abstract.cant.be.instantiated': {
    title: 'cannot be instantiated',
    meaning: "You can't use new on an abstract class or an interface.",
    fix: 'Create a concrete subclass, or pass a lambda when the interface has one method.',
  },
  'compiler.err.cant.assign.val.to.var': {
    title: 'cannot assign a value to a final variable',
    meaning: 'A final variable can be assigned only once.',
    fix: 'Assign it once (in the constructor, for fields), or drop final if it truly must change.',
  },
  'compiler.err.not.stmt': {
    title: 'not a statement',
    meaning: 'This line is a value, not an action, for example x + 1; on its own.',
    fix: 'Assign the value, return it, or pass it to a method.',
  },
  'compiler.err.else.without.if': {
    title: "'else' without 'if'",
    meaning: 'This else has no matching if, often because of a stray semicolon or brace.',
    fix: 'Remove the semicolon after the if condition, or fix the braces.',
  },
  'compiler.err.missing.meth.body.or.decl.abstract': {
    title: 'missing method body',
    meaning: 'A method in a class needs a body, unless it is declared abstract.',
    fix: 'Add a body in braces, or mark the method abstract inside an abstract class.',
  },
  'compiler.err.invalid.meth.decl.ret.type.req': {
    title: 'return type required',
    meaning: 'Every method needs a return type, and a constructor must match the class name exactly.',
    fix: 'Add a return type (void if nothing comes back), or fix the constructor name.',
  },
  'compiler.err.cant.ref.non.effectively.final.var': {
    title: 'variable must be final or effectively final',
    meaning: 'A lambda or inner class can only use local variables that never change.',
    fix: 'Stop reassigning the variable, or copy it into a new variable that you never change.',
  },
  'compiler.err.call.must.be.first.stmt.in.ctor': {
    title: 'this() or super() must come first',
    meaning: 'In Java 17, a constructor must call this(...) or super(...) before anything else.',
    fix: 'Move the call to the first line of the constructor.',
  },
  'compiler.err.ref.ambiguous': {
    title: 'ambiguous reference',
    meaning: 'Two methods or classes match this name equally well.',
    fix: 'Use the fully qualified name, or cast an argument so only one method fits.',
  },
  'compiler.err.doesnt.exist': {
    title: 'package does not exist',
    meaning: "An import names a package that isn't available.",
    fix: 'Check the package name. Only the JDK, JUnit and ArchUnit are on the class path here.',
  },
  'compiler.err.unclosed.str.lit': {
    title: 'unclosed string literal',
    meaning: 'A string starts with a quote but never ends on the same line.',
    fix: 'Add the closing quote, or use \\n for a line break inside the string.',
  },
  'compiler.err.void.not.allowed.here': {
    title: "'void' type not allowed here",
    meaning: 'You used the result of a void method as if it returned a value.',
    fix: 'Call the method on its own line, or change it to return a value.',
  },
};

/** Codes that share an explanation with a broader one. */
const ALIASES: Record<string, string> = {
  'compiler.err.cant.resolve.location': 'compiler.err.cant.resolve',
  'compiler.err.cant.resolve.args': 'compiler.err.cant.resolve',
  'compiler.err.cant.resolve.location.args': 'compiler.err.cant.resolve',
  'compiler.err.cant.resolve.location.args.params': 'compiler.err.cant.resolve',
  'compiler.err.expected2': 'compiler.err.expected',
  'compiler.err.expected3': 'compiler.err.expected',
  'compiler.err.expected4': 'compiler.err.expected',
  'compiler.err.cant.assign.val.to.final.var': 'compiler.err.cant.assign.val.to.var',
  'compiler.err.not.def.public.cant.access': 'compiler.err.report.access',
  'compiler.err.abstract.cant.be.accessed.directly': 'compiler.err.abstract.cant.be.instantiated',
  'compiler.err.calls.not.allowed.here': 'compiler.err.call.must.be.first.stmt.in.ctor',
  'compiler.err.ctor.calls.not.allowed.here': 'compiler.err.call.must.be.first.stmt.in.ctor',
};

export function explainJavac(code: string | undefined, message: string): JavacHelp | null {
  if (code) {
    const direct = HELP[code] ?? HELP[ALIASES[code] ?? ''];
    if (direct) return direct;
  }
  const first = message.split('\n')[0]?.toLowerCase() ?? '';
  const byMessage = Object.values(HELP).find((h) => first.includes(h.title.toLowerCase()));
  return byMessage ?? null;
}

export const JAVAC_HELP_ENTRIES = Object.entries(HELP).map(([code, help]) => ({ code, ...help }));
