import java.util.HashMap;
import java.util.Map;

public class Main {
    static final class Glyph {
        final char symbol;
        String style = "regular"; // mutable, and that is the mistake

        Glyph(char symbol) {
            this.symbol = symbol;
        }
    }

    static final class Glyphs {
        private final Map<Character, Glyph> cache = new HashMap<>();

        Glyph of(char symbol) {
            return cache.computeIfAbsent(symbol, Glyph::new);
        }
    }

    public static void main(String[] args) {
        Glyphs glyphs = new Glyphs();
        Glyph inTitle = glyphs.of('e');
        Glyph inBody = glyphs.of('e');
        inTitle.style = "bold";
        System.out.println(inBody.style);
        System.out.println(inTitle == inBody);
        System.out.println(glyphs.of('x').style);
    }
}
