package elevator.strategy;

import elevator.model.CarStatus;
import elevator.model.HallCall;
import java.util.List;

/** Chooses which car answers a hall call. A variation point: busy buildings dispatch differently. */
public interface DispatchStrategy {
    /** Returns one of {@code cars}, which is never empty and lists the cars in building order. */
    CarStatus choose(HallCall call, List<CarStatus> cars);
}
