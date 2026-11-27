package spreadsheet.sheet;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.NavigableSet;
import java.util.Set;
import java.util.TreeSet;

/** Which cells each formula reads, and the reverse: which formulas read each cell. */
final class DependencyGraph {
    private final Map<String, Set<String>> reads = new HashMap<>();
    private final Map<String, Set<String>> readBy = new HashMap<>();

    /** Whether letting the cell read these cells would close a loop back to the cell itself. */
    boolean wouldCycle(String cell, Set<String> newReads) {
        Deque<String> toVisit = new ArrayDeque<>(newReads);
        Set<String> visited = new HashSet<>();
        while (!toVisit.isEmpty()) {
            String next = toVisit.pop();
            if (next.equals(cell)) {
                return true;
            }
            if (visited.add(next)) {
                toVisit.addAll(reads.getOrDefault(next, Set.of()));
            }
        }
        return false;
    }

    /** Replaces the cells this cell reads, keeping the reverse edges in step. */
    void setReads(String cell, Set<String> newReads) {
        for (String old : reads.getOrDefault(cell, Set.of())) {
            Set<String> readers = readBy.get(old);
            readers.remove(cell);
            if (readers.isEmpty()) {
                readBy.remove(old);
            }
        }
        if (newReads.isEmpty()) {
            reads.remove(cell);
        } else {
            reads.put(cell, Set.copyOf(newReads));
        }
        for (String read : newReads) {
            readBy.computeIfAbsent(read, key -> new TreeSet<>()).add(cell);
        }
    }

    /**
     * The changed cell and every formula that depends on it, directly or not, ordered so that each
     * comes after every affected cell it reads. Cells that are ready together go in name order.
     */
    List<String> recalculationOrder(String changed) {
        Set<String> affected = changedAndDependents(changed);
        Map<String, Integer> waitingOn = new HashMap<>();
        NavigableSet<String> ready = new TreeSet<>();
        for (String cell : affected) {
            int inputs = (int) reads.getOrDefault(cell, Set.of()).stream().filter(affected::contains).count();
            waitingOn.put(cell, inputs);
            if (inputs == 0) {
                ready.add(cell);
            }
        }
        List<String> order = new ArrayList<>();
        while (!ready.isEmpty()) {
            String cell = ready.pollFirst();
            order.add(cell);
            for (String reader : readBy.getOrDefault(cell, Set.of())) {
                if (waitingOn.merge(reader, -1, Integer::sum) == 0) {
                    ready.add(reader);
                }
            }
        }
        return order;
    }

    private Set<String> changedAndDependents(String changed) {
        Set<String> affected = new HashSet<>();
        Deque<String> toVisit = new ArrayDeque<>(List.of(changed));
        while (!toVisit.isEmpty()) {
            String cell = toVisit.pop();
            if (affected.add(cell)) {
                toVisit.addAll(readBy.getOrDefault(cell, Set.of()));
            }
        }
        return affected;
    }
}
