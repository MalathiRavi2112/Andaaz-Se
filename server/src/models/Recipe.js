import mongoose from 'mongoose';

const detectedActionSchema = new mongoose.Schema(
  {
    timestamp: { type: String, default: '' },
    action: { type: String, required: true },
    detail: { type: String, default: '' },
  },
  { _id: false }
);

const ingredientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    quantity: { type: String, default: 'Not specified (கையளவு / by andaaz)', trim: true },
    notes: { type: String, default: '', trim: true },
    isUnclear: { type: Boolean, default: false },
  },
  { _id: false }
);

const instructionStepSchema = new mongoose.Schema(
  {
    stepNumber: { type: Number, required: true },
    title: { type: String, default: '', trim: true },
    instruction: { type: String, required: true, trim: true },
    visualCue: { type: String, default: '', trim: true },
    duration: { type: String, default: 'Not specified', trim: true },
  },
  { _id: false }
);

const expressionSchema = new mongoose.Schema(
  {
    tamil: { type: String, default: '', trim: true },
    meaning: { type: String, default: '', trim: true },
    context: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const recipeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    tamilTitle: {
      type: String,
      default: '',
      trim: true,
    },
    subtitle: {
      type: String,
      default: '',
      trim: true,
    },
    prepTime: {
      type: String,
      default: 'Not specified',
      trim: true,
    },
    cookTime: {
      type: String,
      default: 'Not specified',
      trim: true,
    },
    difficulty: {
      type: String,
      default: 'Home-style',
      trim: true,
    },
    sourceVideoName: {
      type: String,
      default: '',
    },
    videoUrl: {
      type: String,
      default: '',
    },
    audioUrl: {
      type: String,
      default: '',
    },
    thumbnailUrl: {
      type: String,
      default: '',
    },
    recipeImageUrl: {
      type: String,
      default: '/images/doc-paal-payasam.jpg',
    },
    transcript: {
      type: String,
      default: '',
    },
    detectedActions: {
      type: [detectedActionSchema],
      default: [],
    },
    ingredients: {
      type: [ingredientSchema],
      default: [],
    },
    prepSteps: {
      type: [String],
      default: [],
    },
    instructions: {
      type: [instructionStepSchema],
      default: [],
    },
    visualCues: {
      type: [String],
      default: [],
    },
    textureAndConsistency: {
      type: [String],
      default: [],
    },
    cookingTips: {
      type: [String],
      default: [],
    },
    traditionalExpressions: {
      type: [expressionSchema],
      default: [],
    },
    missingInfo: {
      type: [String],
      default: [],
    },
    processingMode: {
      type: String,
      enum: ['live', 'demo'],
      default: 'live',
    },
    isSaved: {
      type: Boolean,
      default: true,
    },
    isFavorite: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

export const Recipe = mongoose.model('Recipe', recipeSchema);
