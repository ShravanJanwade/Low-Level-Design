package dailygrind.rewards;

import java.io.IOException;
import java.io.StringReader;
import java.io.UncheckedIOException;
import java.util.List;

/** The checked IOException is handled at the edge and wrapped, keeping the original as the cause. */
public class Main {
    public static void main(String[] args) {
        List<StampCard> cards = load("C-42,7\nC-43,12");
        System.out.println(cards.size() + " cards loaded");
        try {
            load("C-44,lots");
        } catch (NumberFormatException e) {
            System.out.println("Bad line: " + e.getMessage());
        }
    }

    static List<StampCard> load(String text) {
        try {
            return CardFile.read(new StringReader(text));
        } catch (IOException e) {
            throw new UncheckedIOException("Could not read the card file", e);
        }
    }
}
