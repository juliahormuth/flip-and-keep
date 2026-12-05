package br.com.flipkeep.review.application;

import br.com.flipkeep.review.domain.ReviewSchedule;

public interface RecordReviewUseCase {

	ReviewSchedule execute(RecordReviewCommand command);
}
