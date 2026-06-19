/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface GoogleDriveFile {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  modifiedTime?: string;
  webViewLink?: string;
}

/**
 * Lists files from user's Google Drive.
 * We filter for standard legal files or support simple queries.
 */
export async function listDriveFiles(
  accessToken: string,
  searchQuery?: string
): Promise<GoogleDriveFile[]> {
  try {
    let q = "trashed = false";
    if (searchQuery) {
      // Escape single quotes in search query
      const cleanQuery = searchQuery.replace(/'/g, "\\'");
      q += ` and name contains '${cleanQuery}'`;
    }
    
    const url = new URL('https://www.googleapis.com/drive/v3/files');
    url.searchParams.append('q', q);
    url.searchParams.append('fields', 'files(id, name, mimeType, size, modifiedTime, webViewLink)');
    url.searchParams.append('pageSize', '30');
    url.searchParams.append('orderBy', 'modifiedTime desc');

    const res = await fetch(url.toString(), {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error?.message || 'Failed to list files from Google Drive');
    }

    const data = await res.json();
    return data.files || [];
  } catch (err) {
    console.error('listDriveFiles error:', err);
    throw err;
  }
}

/**
 * Downloads or exports file content from Google Drive.
 * If it's a Google Doc, we export it as plain text. Otherwise, we fetch standard media.
 */
export async function downloadFileContent(
  accessToken: string,
  fileId: string,
  mimeType: string
): Promise<string> {
  try {
    const isGoogleDoc = mimeType === 'application/vnd.google-apps.document';
    let url = `https://www.googleapis.com/drive/v3/files/${fileId}`;

    if (isGoogleDoc) {
      url += `/export?mimeType=text/plain`;
    } else {
      url += `?alt=media`;
    }

    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!res.ok) {
      if (isGoogleDoc) {
        throw new Error('Could not export Google Doc content');
      }
      throw new Error('Could not download file content or file is binary');
    }

    return await res.text();
  } catch (err) {
    console.error('downloadFileContent error:', err);
    throw err;
  }
}

/**
 * Uploads a text or contract file to Google Drive.
 */
export async function uploadFileToDrive(
  accessToken: string,
  name: string,
  content: string,
  mimeType: string = 'text/plain'
): Promise<GoogleDriveFile> {
  try {
    const metadata = {
      name,
      mimeType,
    };

    // We do a simple multipart upload or two-step metadata + media upload.
    // For simplicity and high reliability, we construct a multipart body:
    const boundary = '-------314159265358979323846';
    const delimiter = `\r\n--${boundary}\r\n`;
    const closeDelimiter = `\r\n--${boundary}--`;

    const multipartRequestBody =
      delimiter +
      'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
      JSON.stringify(metadata) +
      delimiter +
      'Content-Type: ' + mimeType + '\r\n\r\n' +
      content +
      closeDelimiter;

    const res = await fetch(
      'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,size,modifiedTime,webViewLink',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': `multipart/related; boundary="${boundary}"`,
        },
        body: multipartRequestBody,
      }
    );

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.error?.message || 'Failed to upload contract to Google Drive');
    }

    return await res.json();
  } catch (err) {
    console.error('uploadFileToDrive error:', err);
    throw err;
  }
}

/**
 * Deletes a file from Google Drive.
 */
export async function deleteFileFromDrive(
  accessToken: string,
  fileId: string
): Promise<boolean> {
  try {
    const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.error?.message || 'Failed to delete file from Google Drive');
    }

    return true;
  } catch (err) {
    console.error('deleteFileFromDrive error:', err);
    throw err;
  }
}
