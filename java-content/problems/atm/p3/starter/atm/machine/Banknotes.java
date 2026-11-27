package atm.machine;

import java.util.Collections;
import java.util.EnumMap;
import java.util.Map;
import java.util.StringJoiner;

/** A bundle of notes: how many of each denomination, with no zero counts kept. Immutable. Leave this file as it is. */
public record Banknotes(Map<Denomination, Integer> counts) {
    public Banknotes {
        EnumMap<Denomination, Integer> kept = new EnumMap<>(Denomination.class);
        counts.forEach((denomination, count) -> {
            if (count < 0) {
                throw new IllegalArgumentException("A count of notes cannot be negative: " + count + " x " + denomination);
            }
            if (count > 0) {
                kept.put(denomination, count);
            }
        });
        counts = Collections.unmodifiableMap(kept);
    }

    public static Banknotes none() {
        return new Banknotes(Map.of());
    }

    public static Banknotes of(Denomination denomination, int count) {
        return new Banknotes(Map.of(denomination, count));
    }

    public int count(Denomination denomination) {
        return counts.getOrDefault(denomination, 0);
    }

    public long totalCents() {
        long total = 0;
        for (Map.Entry<Denomination, Integer> entry : counts.entrySet()) {
            total += entry.getKey().cents() * entry.getValue();
        }
        return total;
    }

    public Banknotes plus(Banknotes other) {
        EnumMap<Denomination, Integer> sum = new EnumMap<>(Denomination.class);
        for (Denomination denomination : Denomination.values()) {
            sum.put(denomination, count(denomination) + other.count(denomination));
        }
        return new Banknotes(sum);
    }

    @Override
    public String toString() {
        if (counts.isEmpty()) {
            return "no notes";
        }
        StringJoiner notes = new StringJoiner(", ");
        counts.forEach((denomination, count) -> notes.add(count + " x " + denomination));
        return notes.toString();
    }
}
