package dailygrind.rewards;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.Reader;
import java.util.ArrayList;
import java.util.List;

/** Reads lines such as "C-42,7" into cards. A failed read throws the checked IOException. */
public final class CardFile {
    private CardFile() {}

    public static List<StampCard> read(Reader source) throws IOException {
        List<StampCard> cards = new ArrayList<>();
        try (BufferedReader reader = new BufferedReader(source)) {
            String line;
            while ((line = reader.readLine()) != null) {
                String[] parts = line.split(",");
                cards.add(new StampCard(parts[0], Integer.parseInt(parts[1])));
            }
        }
        return cards;
    }
}
