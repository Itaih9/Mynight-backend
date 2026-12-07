import mongoose, { Document, Schema } from 'mongoose';

export interface ISharingPermissions {
  showProPhotos: boolean;
  showGuestPhotos: boolean;
  showGuestStories: boolean;
}

export interface IGuestListFile {
  s3Key: string;
  originalName: string;
  size: number;
  mimeType: string;
  uploadedAt: Date;
}

export interface ICoverImage {
  s3Key: string;
  url: string;
  uploadedAt: Date;
}

export interface IEvent extends Document {
  userId: mongoose.Types.ObjectId;
  name: string;
  eventCode: string;
  customSlug?: string;
  slugChangeCount: number;
  collectionId: string;
  isPaid: boolean;
  packageName?: string;
  packageKey?: string;
  // Album price test arm ('a' | 'b' | 'c'), stamped when first priced.
  priceArm?: string;
  paymentId?: mongoose.Types.ObjectId;
  photoCount: number;
  lastPhotoUploadedAt?: Date;
  uploadStartedAt?: Date;
  uploadExpiresAt?: Date;
  expiresAt: Date;
  weddingDate?: Date;
  // Credited photographer for this event's pro photos (set by admin).
  photographerName?: string;
  photographerInstagram?: string;
  // Disposable-camera mode: guests shoot a limited film roll via /camera/:code.
  disposableEnabled?: boolean;
  disposableShotLimit?: number;
  // Language the guest camera speaks. Hebrew unless the couple's guests are not
  // Hebrew speakers — an English-speaking guest handed a Hebrew shutter screen
  // simply does not take the photo.
  cameraLanguage?: 'he' | 'en';
  // Lead-gen: free פלאש signups are the top of the funnel. Which emails a couple
  // has received now lives in EmailSendLog, not here.
  source?: 'flash_free' | 'paid' | 'admin';
  // Flash plan tier. 'basic' = free (8 shots, no video, no face album); 'plus' =
  // paid (24 shots, video, face recognition). Drives all per-tier gating.
  flashTier?: 'basic' | 'plus';
  // True only for events created via the automation service token. That token
  // may delete an event ONLY when this is true — so it can clean up its own
  // test events but can never delete a real couple's gallery.
  createdByService?: boolean;
  sharingPermissions: ISharingPermissions;
  guestListFile?: IGuestListFile;
  guestListUploadCount: number;
  coverImage?: ICoverImage;
  createdAt: Date;
  updatedAt: Date;
}

const eventSchema = new Schema<IEvent>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    eventCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
    },
    customSlug: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
    },
    slugChangeCount: {
      type: Number,
      default: 0,
    },
    collectionId: {
      type: String,
      required: true,
      unique: true,
    },
    isPaid: {
      type: Boolean,
      default: false,
    },
    packageName: {
      type: String,
      trim: true,
    },
    // The package's stable key, snapshotted at creation. packageName is a
    // display title and is editable in the Packages screen; anything that gates
    // behaviour must read this instead, or a rename turns the gate off.
    packageKey: {
      type: String,
      trim: true,
    },
    priceArm: {
      type: String,
      enum: ['a', 'b', 'c'],
    },
    paymentId: {
      type: Schema.Types.ObjectId,
      ref: 'Payment',
    },
    photoCount: {
      type: Number,
      default: 0,
    },
    lastPhotoUploadedAt: {
      type: Date,
    },
    uploadStartedAt: {
      type: Date,
    },
    uploadExpiresAt: {
      type: Date,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    weddingDate: {
      type: Date,
    },
    photographerName: {
      type: String,
      trim: true,
    },
    photographerInstagram: {
      type: String,
      trim: true,
    },
    disposableEnabled: {
      type: Boolean,
      default: false,
    },
    // Per-event override of the roll length. NO default on purpose: absent means
    // "use the tier" (see rollLengthFor). A stored default cannot be told apart
    // from a deliberate choice, so defaulting it would pin every event to that
    // number the moment the field started being read.
    disposableShotLimit: {
      type: Number,
    },
    cameraLanguage: {
      type: String,
      enum: ['he', 'en'],
      default: 'he',
    },
    source: {
      type: String,
      enum: ['flash_free', 'paid', 'admin'],
      default: 'paid',
    },
    flashTier: {
      type: String,
      enum: ['basic', 'plus'],
      default: 'basic',
    },
    createdByService: {
      type: Boolean,
      default: false,
    },
    sharingPermissions: {
      type: {
        showProPhotos: { type: Boolean, default: true },
        showGuestPhotos: { type: Boolean, default: true },
        showGuestStories: { type: Boolean, default: true },
      },
      default: {
        showProPhotos: true,
        showGuestPhotos: true,
        showGuestStories: true,
      },
    },
    guestListFile: {
      type: {
        s3Key: { type: String, required: true },
        originalName: { type: String, required: true },
        size: { type: Number, required: true },
        mimeType: { type: String, required: true },
        uploadedAt: { type: Date, required: true },
      },
      required: false,
    },
    guestListUploadCount: {
      type: Number,
      default: 0,
    },
    coverImage: {
      type: {
        s3Key: { type: String, required: true },
        url: { type: String, required: true },
        uploadedAt: { type: Date, required: true },
      },
      required: false,
    },
  },
  {
    timestamps: true,
  }
);

eventSchema.index({ userId: 1 });
eventSchema.index({ expiresAt: 1 });
eventSchema.index({ customSlug: 1 });
// Drives the pre-wedding upsell sweep: unpaid free-פלאש events by wedding date.
eventSchema.index({ source: 1, isPaid: 1, weddingDate: 1 });

export const Event = mongoose.model<IEvent>('Event', eventSchema);
