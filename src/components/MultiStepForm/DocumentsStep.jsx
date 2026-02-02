import {
  ModusWcTypography,
  ModusWcFileDropzone,
  ModusWcIcon,
  ModusWcButton,
} from '@trimble-oss/moduswebcomponents-react';
import { formatFileSize } from './utils';

export function DocumentsStep({
  formData,
  onFileSelect,
  onRemoveFile,
}) {
  return (
    <div className="step-content">
      <div className="upload-section">
        <ModusWcTypography
          hierarchy="p"
          size="sm"
          label="Upload your documents (ID proof, address proof, etc.)"
        />

        <div className="file-dropzone-container">
          <ModusWcFileDropzone
            aria-label="Upload documents"
            description="Drag and drop files here or click to browse"
            label="Upload Documents"
            multiple={true}
            fileDraggedOverInstructions="Drop files here to upload"
            onFileSelect={onFileSelect}
            customClass="rounded-dropzone"
          />
        </div>

        {formData.uploadedFiles.length > 0 && (
          <div className="uploaded-files-list">
            <ModusWcTypography
              hierarchy="h6"
              size="sm"
              weight="semibold"
              label="Uploaded Files:"
            />
            <div className="files-grid">
              {formData.uploadedFiles.map((file, index) => (
                <div key={index} className="file-item">
                  <div className="file-info">
                    <ModusWcIcon name="description" size="20" decorative />
                    <div className="file-details">
                      <span className="file-name">{file.name}</span>
                      <span className="file-size">{formatFileSize(file.size)}</span>
                    </div>
                  </div>
                  <ModusWcButton
                    variant="borderless"
                    color="danger"
                    size="sm"
                    shape="circle"
                    aria-label={`Remove ${file.name}`}
                    onButtonClick={() => onRemoveFile(index)}
                  >
                    <ModusWcIcon name="close" size="16" decorative />
                  </ModusWcButton>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
