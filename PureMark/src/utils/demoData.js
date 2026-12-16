import { BRANDS } from '../constants';

/**
 * PureMark — Presentation Fallback & Mock Data Module
 * 
 * Centralizes all fallback data structures and mock generators used during local development
 * or demo modes, keeping the core production services lean and clean.
 */

export const getFallbackProductDetails = (cleanId) => {
  const fallbackIds = {};
  fallbackIds['PRD-8X9B-2023'] = { isAuthentic: true, productHash: 'QmYwAPJth4r2hi4fDz5J5T57T54G8882L1A6T59B4Y6Z', currentOwner: '0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266' };
  fallbackIds['PRD-3K7M-2023'] = { isAuthentic: true, productHash: 'QmZ56T54G8882L1A6T59B4Y6ZYwAPJth4r2hi4fDz5J5T', currentOwner: '0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266' };
  fallbackIds['AUTH123'] = { isAuthentic: true, productHash: 'QmXyZwAPJth4r2hi4fDz5J5T57T54G8882L1A6T59B4Y6Z', currentOwner: '0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266' };

  let idCounter = 1;
  for (let i = 0; i < BRANDS.length; i++) {
    const brandData = BRANDS[i];
    for (let j = 0; j < brandData.models.length; j++) {
      const prodId = `PRD-${brandData.prefix}${idCounter.toString().padStart(2, '0')}-2025`;
      idCounter++;

      const mockHash = `QmIPFS${brandData.prefix}${idCounter}Z${j}YwAPJth4r2hi4fDz5J5T57T54G88`;
      const isAuthentic = (idCounter !== 13 && idCounter !== 35);

      fallbackIds[prodId] = {
        isAuthentic: isAuthentic,
        productHash: mockHash,
        currentOwner: '0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266'
      };
    }
  }

  return fallbackIds[cleanId] || null;
};
