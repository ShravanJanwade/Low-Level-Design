package dailygrind.catering;

import java.util.ArrayList;
import java.util.List;

/** Repeats a standing catering order for the next week. */
public final class StandingOrders {
    public CateringOrder repeat(CateringOrder lastWeek) {
        List<CateringLine> lines = new ArrayList<>();
        for (CateringLine line : lastWeek.lines()) {
            lines.add(new CateringLine(line.item(), line.quantity()));
        }
        CateringOrder nextWeek = new CateringOrder(lastWeek.title(), lastWeek.headcount(), lines);
        lastWeek.notes().forEach(nextWeek::addNote);
        return nextWeek;
    }
}
