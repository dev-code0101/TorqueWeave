import mongoose from 'mongoose';

const { Schema } = mongoose;

const InteractionSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, required: true },
  description: { type: String, required: true },
  metadata: { type: Schema.Types.Mixed, default: {} },
}, {
  timestamps: true,
});

const Interaction = mongoose.model('Interaction', InteractionSchema);

export default Interaction;
