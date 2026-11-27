package dailygrind.refunds;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.io.PrintWriter;
import java.io.StringWriter;
import java.net.URISyntaxException;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.spi.ToolProvider;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class FlatMethodsDesignTest {
    private static final int MAX_NESTING = 2;
    private static final int MAX_LINES = 15;

    @Test
    @DisplayName("No method in RefundDesk nests its ifs more than 2 deep")
    void noMethodNestsDeeply() {
        List<MethodCode> methods = MethodCode.of(RefundDesk.class);
        assertFalse(methods.isEmpty(), "javap found no methods in RefundDesk");
        for (MethodCode method : methods) {
            assertTrue(
                    method.nesting() <= MAX_NESTING,
                    method.name() + " nests its ifs " + method.nesting() + " deep. "
                            + "Turn each check into a guard clause that returns as soon as it fails.");
        }
    }

    @Test
    @DisplayName("No method in RefundDesk is longer than 15 lines")
    void noMethodIsLong() {
        for (MethodCode method : MethodCode.of(RefundDesk.class)) {
            assertTrue(
                    method.lines() <= MAX_LINES,
                    method.name() + " spans " + method.lines() + " lines. "
                            + "Extract the checks into small methods named for what they check.");
        }
    }

    /**
     * One method of a compiled class, read with javap, the disassembler that ships with the JDK. Its
     * nesting is how many if-blocks, each with its own exit, surround the deepest instruction; its
     * lines are the source lines its code spans.
     */
    private record MethodCode(String name, int nesting, int lines) {
        private static final Pattern INSTRUCTION = Pattern.compile("^\\s+(\\d+): ([a-z]\\w*)\\s*(\\d*)");
        private static final Pattern LINE = Pattern.compile("^\\s+line (\\d+): \\d+");

        static List<MethodCode> of(Class<?> type) {
            List<MethodCode> methods = new ArrayList<>();
            Reading current = null;
            for (String text : javap(type).split("\\R")) {
                boolean member = text.startsWith("  ") && !text.startsWith("   ");
                if (member) {
                    if (current != null) {
                        methods.add(current.finish());
                    }
                    current = text.contains("(") ? new Reading(nameOf(text)) : null;
                } else if (current != null) {
                    current.read(text);
                }
            }
            if (current != null) {
                methods.add(current.finish());
            }
            return methods;
        }

        private static String nameOf(String declaration) {
            String beforeParameters = declaration.substring(0, declaration.indexOf('(')).trim();
            String name = beforeParameters.substring(beforeParameters.lastIndexOf(' ') + 1);
            return name.substring(name.lastIndexOf('.') + 1);
        }

        private static String javap(Class<?> type) {
            ToolProvider javap = ToolProvider.findFirst("javap")
                    .orElseThrow(() -> new AssertionError("This check reads bytecode with javap, which ships with the JDK"));
            Path classFile;
            try {
                classFile = Path.of(type.getResource(type.getSimpleName() + ".class").toURI());
            } catch (URISyntaxException e) {
                throw new AssertionError("Could not find the compiled " + type.getSimpleName(), e);
            }
            StringWriter listing = new StringWriter();
            PrintWriter out = new PrintWriter(listing);
            int status = javap.run(out, new PrintWriter(new StringWriter()), "-c", "-l", "-p", classFile.toString());
            out.flush();
            assertEquals(0, status, "javap could not read " + classFile);
            return listing.toString();
        }

        /** Collects one method's instructions, forward conditional jumps and line numbers. */
        private static final class Reading {
            private final String name;
            private final List<Integer> offsets = new ArrayList<>();
            private final List<int[]> jumps = new ArrayList<>();
            private int firstLine = Integer.MAX_VALUE;
            private int lastLine = Integer.MIN_VALUE;

            Reading(String name) {
                this.name = name;
            }

            void read(String text) {
                Matcher instruction = INSTRUCTION.matcher(text);
                if (instruction.find()) {
                    int offset = Integer.parseInt(instruction.group(1));
                    offsets.add(offset);
                    boolean conditional = instruction.group(2).startsWith("if") && !instruction.group(3).isEmpty();
                    if (conditional && Integer.parseInt(instruction.group(3)) > offset) {
                        jumps.add(new int[] {offset, Integer.parseInt(instruction.group(3))});
                    }
                    return;
                }
                Matcher line = LINE.matcher(text);
                if (line.find()) {
                    firstLine = Math.min(firstLine, Integer.parseInt(line.group(1)));
                    lastLine = Math.max(lastLine, Integer.parseInt(line.group(1)));
                }
            }

            MethodCode finish() {
                int deepest = 0;
                for (int offset : offsets) {
                    Set<Integer> exits = new HashSet<>();
                    for (int[] jump : jumps) {
                        if (jump[0] < offset && offset < jump[1]) {
                            exits.add(jump[1]);
                        }
                    }
                    deepest = Math.max(deepest, exits.size());
                }
                int span = lastLine < firstLine ? 0 : lastLine - firstLine + 1;
                return new MethodCode(name, deepest, span);
            }
        }
    }
}
